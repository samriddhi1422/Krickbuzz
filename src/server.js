
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from './routes/authRoutes.js'
import { protect } from "./middleware/authMiddleware.js";
import { startSimulator } from "./services/simuator.js";
import initializeDemoMatch from "./services/matchInitializerService.js"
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
    await startSimulator("demo");
        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();
