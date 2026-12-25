
import express from "express";
import { submitPrediction } from "../controller/predictionController.js";
import { protect } from "../middleware/authMiddleware.js";
import { getLeaderboard } from "../controller/predictionController.js";
const router = express.Router();

router.post("/:id/predictions", protect, submitPrediction);
router.get("/:id/leaderboard", getLeaderboard);

export default router;
