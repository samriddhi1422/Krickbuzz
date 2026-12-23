
const ws = new WebSocket(
  "ws://localhost:5000/ws?matchId=demo&since=0"
);

ws.onopen = () => {
  console.log("Connected to Krikbuzz Live!");
};

ws.onmessage = (event) => {
  const ball = JSON.parse(event.data);

  console.log("Received ball:", ball);
};

ws.onerror = (error) => {
  console.log("WebSocket error:", error);
};

ws.onclose = () => {
  console.log("WebSocket disconnected");
};
