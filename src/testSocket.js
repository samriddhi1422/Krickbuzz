
const ws = new WebSocket(
  "ws://localhost:5000/ws?matchId=edb7683f-c9fd-4d24-a16c-a6496de6a4b3&since=0"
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
