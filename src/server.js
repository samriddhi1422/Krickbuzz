
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from './routes/authRoutes.js'
import { protect } from "./middleware/authMiddleware.js";
import { startSimulator } from "./services/simuator.js";
import initializeDemoMatch from "./services/matchInitializerService.js"
import { createServer } from "http";
import { attachMatchSocket } from "./socket/matchSocket.js";
import matchRoutes from "./routes/matchRoutes.js";
import Match from "./models/match.js";
import predictionRoutes from "./routes/predictionRoutes.js"
import chatRoutes from "./routes/chatRoutes.js"
dotenv.config()
const app = express()

app.use(cors());
app.use(express.json());
// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});
app.use('/api/auth' ,authRoutes);
app.use('/api/matches', matchRoutes);


app.use('/api/matches', predictionRoutes);
app.use('/api/matches', chatRoutes);


app.use('/api/prediction', predictionRoutes);
app.use('/api/chat', chatRoutes);
app.get("/api/test-protected", protect, (req, res) => {
    res.json({
        message: "Protected route working!",
        user: req.user
    });
});
// Start server 

const startServer = async () => {
  try {
    await connectDB();

    await initializeDemoMatch();

    const httpServer = createServer(app);

    attachMatchSocket(httpServer);
    const PORT = process.env.PORT;
    await new Promise((resolve, reject) => {
      httpServer.once("error", reject);
      httpServer.listen(PORT, resolve);
    });

    console.log(`Server running on port ${PORT}`);


// Restart simulators for ALL live matches
const liveMatches = await Match.find({ status: "live" });

for (const match of liveMatches) {
  await startSimulator(match._id);
}

console.log(`Resumed ${liveMatches.length} live match(es).`);

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();


