
import processDelivery from "./matchService.js";
import Match from "../models/match.js";
let simulatorRunning = false;
let timer = null;

const generateDelivery = () => {
  const random = Math.random();

  // 10% chance of a wide
  if (random < 0.10) {
    return {
      batterName: "Virat Kohli",
      bowlerName: "Pat Cummins",
      runs: 0,
      extras: 1,
      extraType: "wide",
      wicket: false,
      dismissalType: null
    };
  }

  // 8% chance of a wicket
  if (random < 0.18) {
    return {
      batterName: "Virat Kohli",
      bowlerName: "Pat Cummins",
      runs: 0,
      extras: 0,
      extraType: "none",
      wicket: true,
      dismissalType: "bowled"
    };
  }

  // Otherwise generate runs
  const possibleRuns = [0, 1, 1, 2, 2, 3, 4, 4, 6];
  const runs = possibleRuns[
    Math.floor(Math.random() * possibleRuns.length)
  ];

  return {
    batterName: "Virat Kohli",
    bowlerName: "Pat Cummins",
    runs,
    extras: 0,
    extraType: "none",
    wicket: false,
    dismissalType: null
  };
};

export const startSimulator = async (matchId = "demo") => {
  if (simulatorRunning) {
    console.log("Simulator is already running!");
    return;
  }

  const match = await Match.findById(matchId);

  if (!match || match.status !== "live") {
    throw new Error("Match not found or not live");
  }

  simulatorRunning = true;

  console.log(`Simulator started for match: ${matchId}`);

  const runNextBall = async () => {
    if (!simulatorRunning) return;

    try {
      const currentMatch = await Match.findById(matchId);

      if (!currentMatch || currentMatch.status !== "live") {
        stopSimulator();
        console.log("Simulator stopped: match is not live.");
        return;
      }

      const delivery = generateDelivery();

      const result = await processDelivery(matchId, delivery);

      console.log(
        `Ball ${result.ballData.seq}: ${result.ballData.totalRuns} runs`
      );

      console.log(
        `Score: ${result.updatedMatch.totalRuns}/${result.updatedMatch.wickets}`
      );

      if (result.inningsComplete) {
        stopSimulator();
        await Match.updateOne(
          { _id: matchId },
          { $set: { status: "completed" } }
        );
        console.log("Innings completed. Simulator stopped.");
        return;
      }

    } catch (error) {
      console.error("Simulator error:", error.message);
    }

    if (simulatorRunning) {
      timer = setTimeout(runNextBall, 3000);
    }
  };

  runNextBall();
};

export const stopSimulator = () => {
  simulatorRunning = false;

  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
};
