
import Match from "../models/Match.js";

const initializeDemoMatch = async () => {
  try {
    let match = await Match.findById("demo");

    if (!match) {
      match = await Match.create({
        _id: "demo",
        teamA: "India",
        teamB: "Australia",
        status: "live",
        innings: 1,
        totalRuns: 0,
        wickets: 0,
        legalBalls: 0,
        runRate: 0,
        lastSeq: 0,
        oversLimit: 20
      });

      console.log("Demo match created successfully!");
    } else {
      console.log("Demo match already exists!");
    }

    return match;

  } catch (error) {
    console.error("Demo match initialization failed:", error.message);
    throw error;
  }
};

export default initializeDemoMatch;
