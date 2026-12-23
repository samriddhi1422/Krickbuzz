
import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import { randomUUID } from "crypto";
import { startSimulator } from "../services/simuator.js";
// GET all matches
export const getMatches = async (req, res) => {
  try {
    const matches = await Match.find()
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      matches
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch matches",
      error: error.message
    });
  }
};


// GET ball history
export const getMatchBalls = async (req, res) => {
  try {
    const { id } = req.params;

    // Read sequence number from query
    const since = Number(req.query.since ?? 0);

    if (!Number.isSafeInteger(since) || since < 0) {
      return res.status(400).json({
        message: "Invalid sequence number"
      });
    }

    // Check if match exists
    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    // Fetch balls after the given sequence
    const balls = await Ball.find({
      matchId: id,
      seq: { $gt: since }
    })
      .sort({ seq: 1 })
      .lean();

    return res.status(200).json({
      balls
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch ball history",
      error: error.message
    });
  }
};

export const createMatch = async (req, res) => {
  try {
    const { teamA, teamB, oversLimit = 20 } = req.body;

    // Validate team names
    if (
      !teamA?.trim() ||
      !teamB?.trim() ||
      teamA.trim().toLowerCase() === teamB.trim().toLowerCase()
    ) {
      return res.status(400).json({
        message: "Please provide two different team names"
      });
    }

    // Validate overs
    if (
      !Number.isInteger(oversLimit) ||
      oversLimit < 1 ||
      oversLimit > 50
    ) {
      return res.status(400).json({
        message: "Overs limit must be between 1 and 50"
      });
    }

    const match = await Match.create({
      _id: randomUUID(),
      teamA: teamA.trim(),
      teamB: teamB.trim(),
      status: "upcoming",
      innings: 1,
      totalRuns: 0,
      wickets: 0,
      legalBalls: 0,
      runRate: 0,
      lastSeq: 0,
      oversLimit
    });

    return res.status(201).json({
      message: "Match created successfully",
      match
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to create match",
      error: error.message
    });
  }
};

export const startMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    if (match.status === "completed") {
      return res.status(400).json({
        message: "Cannot start a completed match"
      });
    }

    if (match.status === "live") {
      return res.status(409).json({
        message: "Match is already live"
      });
    }

    match.status = "live";
    await match.save();

    await startSimulator(match._id);

    return res.status(200).json({
      message: "Match started successfully",
      match
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to start match",
      error: error.message
    });
  }
};
