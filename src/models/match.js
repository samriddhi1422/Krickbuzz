
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
    {
        // We want our demo match ID to be exactly "demo"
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

        // Current innings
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

        // Number of legal deliveries in current innings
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

        // Last globally generated ball sequence number
        lastSeq: {
            type: Number,
            default: 0
        },

        // Demo match configuration
        oversLimit: {
            type: Number,
            default: 20
        }
    },
    {
        timestamps: true
    }
);

const Match =
  mongoose.models.Match ||
  mongoose.model("Match", matchSchema);

export default Match;
