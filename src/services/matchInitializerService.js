
import Match from "../models/match.js";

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

      console.log("Demo match created!");
    } else if (match.status === "completed") {
  match.status = "live";
  match.innings = 1;
  match.totalRuns = 0;
  match.wickets = 0;
  match.legalBalls = 0;
  match.runRate = 0;
  match.target = null;
  match.result = null;
  match.winner = null;

  match.firstInningsRuns = null;
  match.firstInningsWickets = null;
  match.firstInningsLegalBalls = null;

  match.cycleId = (match.cycleId || 1) + 1;

  await match.save();
}
    return match;
  } catch (error) {
    console.error("Demo initialization failed:", error.message);
    throw error;
  }
};

export default initializeDemoMatch;
