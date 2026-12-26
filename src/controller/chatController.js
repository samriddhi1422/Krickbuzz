
import Match from "../models/match.js";
import User from "../models/user.js";
import ChatMessage from "../models/chatmessage.js";
import { moderateMessage } from "../services/moderationService.js";
import { broadcastChat } from "../socket/matchSocket.js";
export const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const matchId = req.params.id;
    const userId = req.user.id;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty"
      });
    }

    if (text.trim().length > 300) {
      return res.status(400).json({
        message: "Message cannot exceed 300 characters"
      });
    }

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    if (match.status !== "live") {
      return res.status(400).json({
        message: "Chat is available only during a live match"
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    let isAbusive;

    try {
      isAbusive = await moderateMessage(text.trim());
    } catch (error) {
      console.error("AI moderation failed:", error.message);
      return res.status(503).json({
        message: "Chat moderation is temporarily unavailable."
      });
    }

    if (isAbusive) {
      return res.status(422).json({
        message: "Your message violates our community guidelines."
      });
    }

    const message = await ChatMessage.create({
      matchId,
      cycleId: match.cycleId || 1,
      userId,
      userName: user.name,
      text: text.trim()
    });

    broadcastChat(matchId, message.toObject());

    return res.status(201).json({
      message: "Message sent successfully",
      chat: message
    });

  } catch (error) {
    console.error("Chat error:", error.message);

    return res.status(500).json({
      message: "Failed to send message"
    });
  }
};


export const getMessages = async (req, res) => {
  try {
    const { id: matchId } = req.params;

    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const messages = await ChatMessage.find({
      matchId,
      cycleId: match.cycleId || 1
    })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      messages
    });

  } catch (error) {
    console.error("Fetch chat error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch chat messages"
    });
  }
};



