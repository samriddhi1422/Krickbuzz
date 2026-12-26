
import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
  cycleId: {
  type: Number,
  default: 1,
  index: true
},
    matchId: {
      type: String,
      ref: "Match",
      required: true
    },

    innings: {
      type: Number,
      enum: [1, 2],
      required: true
    },

    over: {
      type: Number,
      min: 1,
      required: true
    },

    bucket: {
      type: String,
      enum: ["0-5", "6-10", "11+"],
      required: true
    },

    actualRuns: {
      type: Number,
      default: null
    },

    points: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ["pending", "scored"],
      default: "pending"
    }
  },
  { timestamps: true }
);

predictionSchema.index(
  { userId: 1, matchId: 1, innings: 1, over: 1 },
  { unique: true }
);

const Prediction =
  mongoose.models.Prediction ||
  mongoose.model("Prediction", predictionSchema);

export default Prediction;
