
import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      ref: "Match",
      required: true
    },
  cycleId: {
  type: Number,
  default: 1,
  index: true
},
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    userName: {
      type: String,
      required: true,
      trim: true
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },

    moderationStatus: {
      type: String,
      enum: ["approved", "blocked"],
      default: "approved"
    }
  },
  { timestamps: true }
);

const ChatMessage =
  mongoose.models.ChatMessage ||
  mongoose.model("ChatMessage", chatMessageSchema);

export default ChatMessage;
