
import { WebSocketServer, WebSocket } from "ws";
import Ball from "../models/ball.js";
import Match from "../models/match.js";
import ChatMessage from "../models/chatmessage.js";
const matchClients = new Map();

const sendBall = (client, ball) => {
  if (client.ws.readyState !== WebSocket.OPEN) return;

  client.ws.send(JSON.stringify({
    ...ball,
    type: "ball"
  }));
};
const sendChat = (client, message) => {
  if (client.ws.readyState !== WebSocket.OPEN) return;

  client.ws.send(JSON.stringify({
    type: "chat",
    message
  }));
};
const sendCommentary = (client, data) => {
  if (client.ws.readyState !== WebSocket.OPEN) return;

  client.ws.send(JSON.stringify({
    type: "commentary",
    ...data
  }));
};

export const broadcastCommentary = (matchId, commentaryData) => {
  const clients = matchClients.get(matchId);

  if (!clients) return;

  for (const client of clients) {
    if (!client.ready) {
      client.pendingCommentaries.push(commentaryData);
    } else {
      sendCommentary(client, commentaryData);
    }
  }
};
// Broadcast one saved delivery to all fans watching that match
export const broadcastBall = (matchId, ballData) => {
  const clients = matchClients.get(matchId);

  if (!clients) return;

  for (const client of clients) {
    if (!client.ready) {
      client.pending.push(ballData);
    } else {
      sendBall(client, ballData);
    }
  }
};
export const broadcastChat = (matchId, messageData) => {
  const clients = matchClients.get(matchId);

  if (!clients) return;

  for (const client of clients) {
    if (!client.ready) {
      client.pendingChats.push(messageData);
    } else {
      sendChat(client, messageData);
    }
  }
};
export const attachMatchSocket = (server) => {
  const wss = new WebSocketServer({
    server,
    path: "/ws"
  });

  wss.on("connection", async (ws, request) => {
    const url = new URL(request.url, "http://localhost");

    const matchId = url.searchParams.get("matchId");
    const sinceValue = url.searchParams.get("since") ?? "0";
    const since = Number(sinceValue);

    if (
      !matchId ||
      !Number.isSafeInteger(since) ||
      since < 0
    ) {
      ws.close(1008, "Invalid matchId or since");
      return;
    }

    const match = await Match.findById(matchId);

    if (!match) {
      ws.close(1008, "Match not found");
      return;
    }

   const client = {
  ws,
  ready: false,
  pending: [],
  pendingChats: [],
  pendingCommentaries: []
};


    if (!matchClients.has(matchId)) {
      matchClients.set(matchId, new Set());
    }

    const clients = matchClients.get(matchId);
    clients.add(client);

    ws.on("close", () => {
      clients.delete(client);

      if (clients.size === 0) {
        matchClients.delete(matchId);
      }
    });

    try {
      // Fetch missed deliveries from MongoDB
      const missedBalls = await Ball.find({
  matchId,
  cycleId: match.cycleId || 1,
  seq: { $gt: since }
})
.sort({ seq: 1 })
.lean();

      let lastSentSeq = since;

      // Send missed balls first
      for (const ball of missedBalls) {
        if (ws.readyState !== WebSocket.OPEN) return;

        if (ball.seq > lastSentSeq) {
          sendBall(client, ball);
          lastSentSeq = ball.seq;
        }
      }

      // Send balls generated while history was loading
      client.pending.sort((a, b) => a.seq - b.seq);

      for (const ball of client.pending) {
        if (ws.readyState !== WebSocket.OPEN) return;

        if (ball.seq > lastSentSeq) {
          sendBall(client, ball);
          lastSentSeq = ball.seq;
        }
      }

      client.pending = [];
client.pendingChats.sort(
  (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
);

for (const message of client.pendingChats) {
  if (ws.readyState !== WebSocket.OPEN) return;
  sendChat(client, message);
}

client.pendingChats = [];
client.ready = true;
client.pendingCommentaries.sort(
  (a, b) => a.seq - b.seq
);

for (const commentary of client.pendingCommentaries) {
  if (ws.readyState !== WebSocket.OPEN) return;
  sendCommentary(client, commentary);
}

client.pendingCommentaries = [];
      console.log(`Fan connected to match: ${matchId}`);
    } catch (error) {
      console.error("WebSocket error:", error.message);
      ws.close(1011, "Unable to load match history");
    }
  });

  console.log("WebSocket server attached at /ws");

  return wss;
};
