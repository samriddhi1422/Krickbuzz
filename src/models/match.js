
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true
    },

    teamA: {
      type: String,
      required: true
    },

    teamB: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "upcoming"
    },

    innings: {
      type: Number,
      enum: [1, 2],
      default: 1
    },

    // Current innings scoreboard
    totalRuns: {
      type: Number,
      default: 0,
      min: 0
    },

    wickets: {
      type: Number,
      default: 0,
      min: 0,
      max: 10
    },

    legalBalls: {
      type: Number,
      default: 0,
      min: 0
    },

    runRate: {
      type: Number,
      default: 0,
      min: 0
    },

    // First innings final scoreboard
    firstInningsRuns: {
      type: Number,
      default: null
    },

    firstInningsWickets: {
      type: Number,
      default: null
    },

    firstInningsLegalBalls: {
      type: Number,
      default: null
    },

    // Target for second innings
    target: {
      type: Number,
      default: null
    },

    // Global ball sequence (never resets)
    lastSeq: {
      type: Number,
      default: 0
    },

    oversLimit: {
      type: Number,
      default: 20
    },
    winner: {
  type: String,
  default: null
},
cycleId: {
  type: Number,
  default: 1
},
result: {
  type: String,
  default: null
},
  },
  
  {
    timestamps: true
  }
);

const Match =
  mongoose.models.Match ||
  mongoose.model("Match", matchSchema);

export default Match;
