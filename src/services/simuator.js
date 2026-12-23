
import processDelivery from "./matchService.js";
import Match from "../models/Match.js";

// Each match gets its own simulator
const activeSimulators = new Map();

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

// Start a particular match simulator
export const startSimulator = async (matchId) => {
  if (activeSimulators.has(matchId)) {
    console.log(`Simulator already running for ${matchId}`);
    return;
  }

  const match = await Match.findById(matchId);

  if (!match) {
    throw new Error("Match not found");
  }

  if (match.status !== "live") {
    throw new Error("Match is not live");
  }

  const simulator = {
    timer: null,
    running: true
  };

  activeSimulators.set(matchId, simulator);

  console.log(`Simulator started for match: ${matchId}`);

  const runNextBall = async () => {
    if (!simulator.running) return;

    try {
      const currentMatch = await Match.findById(matchId);

      if (!currentMatch || currentMatch.status !== "live") {
        stopSimulator(matchId);
        console.log(`Simulator stopped for ${matchId}`);
        return;
      }

      const delivery = generateDelivery();

      const result = await processDelivery(matchId, delivery);

      console.log(
        `[${matchId}] Ball ${result.ballData.seq}: ${result.ballData.totalRuns} runs`
      );

      console.log(
        `[${matchId}] Score: ${result.updatedMatch.totalRuns}/${result.updatedMatch.wickets}`
      );

      if (result.inningsComplete) {
        await Match.updateOne(
          { _id: matchId, status: "live" },
          { $set: { status: "completed" } }
        );

        stopSimulator(matchId);

        console.log(`Match completed: ${matchId}`);
        return;
      }

    } catch (error) {
      console.error(
        `Simulator error for ${matchId}:`,
        error.message
      );
    }

    if (simulator.running) {
      simulator.timer = setTimeout(runNextBall, 3000);
    }
  };

  // Generate the first delivery immediately
  runNextBall();
};

// Stop only the requested match simulator
export const stopSimulator = (matchId) => {
  const simulator = activeSimulators.get(matchId);

  if (!simulator) {
    console.log(`No active simulator for ${matchId}`);
    return;
  }

  simulator.running = false;

  if (simulator.timer) {
    clearTimeout(simulator.timer);
  }

  activeSimulators.delete(matchId);

  console.log(`Simulator stopped: ${matchId}`);
};

export const getActiveSimulators = () => {
  return [...activeSimulators.keys()];
};
