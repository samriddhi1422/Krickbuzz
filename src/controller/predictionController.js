
import Match from "../models/match.js";
import Ball from "../models/ball.js";
import Prediction from "../models/prediction.js";
import mongoose from "mongoose";
import User from "../models/user.js";
export const submitPrediction = async (req, res) => {
  try {
    const { innings, over, bucket } = req.body;
    const matchId = req.params.id;
    const userId = req.user.id;
    console.log("Request body:", req.body);
    // Validate input
    if (
      !Number.isInteger(innings) ||
      !Number.isInteger(over) ||
      !["0-5", "6-10", "11+"].includes(bucket)
    ) {
      return res.status(400).json({
        message: "Invalid prediction details"
      });
    }

    // Find match
    const match = await Match.findById(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    if (match.status !== "live") {
      return res.status(400).json({
        message: "Predictions are available only for live matches"
      });
    }

    if (innings !== match.innings) {
      return res.status(400).json({
        message: "Invalid innings"
      });
    }

    // Only allow prediction for the upcoming over
    const upcomingOver =
  match.legalBalls === 0
    ? 1
    : Math.floor(match.legalBalls / 6) + 2;

if (over !== upcomingOver) {
  return res.status(400).json({
    message: `You can only predict over ${upcomingOver}`
  });
}

    // Check whether any delivery has already started this over.
    
    const existingBalls = await Ball.countDocuments({
      matchId,
        cycleId: match.cycleId || 1,
      innings,
      over
    });

    if (existingBalls > 0) {
      return res.status(400).json({
        message: "Predictions are locked. This over has already started."
      });
    }

    // Save prediction
   const prediction = await Prediction.create({
  userId,
  matchId,
  cycleId: match.cycleId || 1,
  innings,
  over,
  bucket
});

    return res.status(201).json({
      message: "Prediction submitted successfully",
      prediction
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already predicted for this over"
      });
    }

    console.error("Prediction error:", error);

    return res.status(500).json({
      message: "Failed to submit prediction"
    });
  }
};


export const getLeaderboard = async (req, res) => {
  try {
    const { id: matchId } = req.params;

    const match = await Match.findById(matchId).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const cycleId = match.cycleId || 1;

    // Include legacy predictions without cycleId in cycle 1.
    const cycleFilter = cycleId === 1
      ? {
          $or: [
            { cycleId: 1 },
            { cycleId: { $exists: false } }
          ]
        }
      : { cycleId };

    const leaderboard = await Prediction.aggregate([
      {
        $match: {
          matchId,
          ...cycleFilter
        }
      },
      {
        $group: {
          _id: "$userId",
          totalPoints: {
            $sum: "$points"
          },
          predictionsCount: {
            $sum: {
              $cond: [
                { $eq: ["$status", "scored"] },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $sort: {
          totalPoints: -1,
          predictionsCount: -1
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      {
        $unwind: "$user"
      },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          totalPoints: 1,
          predictionsCount: 1
        }
      }
    ]);

    const rankedLeaderboard = leaderboard.map(
      (player, index) => ({
        rank: index + 1,
        ...player
      })
    );

    return res.status(200).json({
      cycleId,
      leaderboard: rankedLeaderboard
    });

  } catch (error) {
    console.error("Leaderboard error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch leaderboard"
    });
  }
};

