
const SOCKET_URL = import.meta.env.VITE_WS_URL;
export const connectMatchSocket = (matchId, since = 0, onMessage, onError) => {
  const token = localStorage.getItem("token");

  const params = new URLSearchParams({
    matchId,
    since: String(since),
  });

  if (token) {
    params.set("token", token);
  }

  const socket = new WebSocket(`${SOCKET_URL}?${params.toString()}`);

  socket.onopen = () => {
    console.log("Connected to match:", matchId);
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage?.(data);
    } catch (error) {
      console.error("Invalid WebSocket message:", error);
    }
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
    onError?.(error);
  };

  socket.onclose = (event) => {
  console.log("WebSocket closed:", {
    matchId,
    code: event.code,
    reason: event.reason,
    wasClean: event.wasClean
  });
};

  return socket;
};
