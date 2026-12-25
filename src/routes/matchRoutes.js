
import express from "express";

import { getMatches,getMatchBalls, createMatch, startMatch,askMatch, getScorecard } from "../controller/matchController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/roleMiddleware.js";
const router = express.Router();

router.get("/", getMatches);

router.get("/:id/balls", getMatchBalls);
router.post("/",protect,adminOnly,createMatch)
router.post("/:id/simulate", protect, adminOnly, startMatch);
router.post("/:id/ask", protect, askMatch);
router.get("/:id/scorecard", getScorecard);
export default router;
