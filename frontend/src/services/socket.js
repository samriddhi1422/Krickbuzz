
export const connectMatchSocket = (matchId, since = 0, onMessage) => {
  const socket = new WebSocket(
    `ws://localhost:5000/ws?matchId=${matchId}&since=${since}`
  );

  socket.onopen = () => {
    console.log("Connected to live match:", matchId);
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    console.log("WebSocket event:", data);

    if (onMessage) {
      onMessage(data);
    }
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  socket.onclose = () => {
    console.log("Disconnected from match:", matchId);
  };

  return socket;
};
