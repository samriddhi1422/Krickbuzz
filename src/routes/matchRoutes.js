
import express from "express";

import { getMatches,getMatchBalls, createMatch } from "../controller/matchController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/roleMiddleware.js";
const router = express.Router();

router.get("/", getMatches);

router.get("/:id/balls", getMatchBalls);
router.post("/",protect,adminOnly,createMatch)
export default router;
