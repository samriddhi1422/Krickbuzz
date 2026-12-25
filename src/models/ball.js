
import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            ref: "Match",
            required: true
        },
        cycleId: {
  type: Number,
  required: true,
  default: 1
},
        seq: {
            type: Number,
            required: true,
            min: 1
        },

        innings: {
            type: Number,
            required: true,
            enum: [1, 2]
        },

        over: {
            type: Number,
            required: true,
            min: 1
        },

       
        ball: {
            type: Number,
            required: true,
            min: 1,
            max: 6
        },

        batterName: {
            type: String,
            required: true
        },

        bowlerName: {
            type: String,
            required: true
        },

        runs: {
            type: Number,
            default: 0,
            min: 0
        },

        extras: {
            type: Number,
            default: 0,
            min: 0
        },

        extraType: {
            type: String,
            enum: ["none", "wide", "noBall", "bye", "legBye"],
            default: "none"
        },

        totalRuns: {
            type: Number,
            required: true,
            min: 0
        },

        legal: {
            type: Boolean,
            required: true
        },

        wicket: {
            type: Boolean,
            default: false
        },

        dismissalType: {
            type: String,
            default: null
        },

        commentary: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

ballSchema.index(
    { matchId: 1, seq: 1 },
    { unique: true }
);

ballSchema.index(
    { matchId: 1, innings: 1, over: 1 }
);

const Ball =   mongoose.models.Ball ||
  mongoose.model("Ball", ballSchema);

export default Ball;
