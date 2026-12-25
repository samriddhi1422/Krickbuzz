
import express from "express";
import { getMessages, sendMessage } from "../controller/chatController.js";
import { protect } from "../middleware/authMiddleware.js";
import { chatRateLimit } from "../middleware/chatRateLimit.js";

const router = express.Router();

router.post("/:id/chat", protect,chatRateLimit, sendMessage);
router.get("/:id/chatHistory", getMessages);
export default router;
