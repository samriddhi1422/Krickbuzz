
import processDelivery from "./matchService.js";
import Match from "../models/match.js";
import { getSquad } from "../utils/playerSquad.js";

const activeSimulators = new Map();

const createPlayerState = (match) => {
  const battingTeam = match.innings === 1
    ? match.teamA
    : match.teamB;

  const bowlingTeam = match.innings === 1
    ? match.teamB
    : match.teamA;

  return {
    batters: getSquad(battingTeam),
    bowlers: getSquad(bowlingTeam),

    strikerIndex: 0,
    nonStrikerIndex: 1,
    nextBatterIndex: 2,

    bowlerIndex: 0
  };
};

const generateDelivery = (state) => {
  const striker = state.batters[state.strikerIndex];
  const bowler = state.bowlers[state.bowlerIndex];

  const random = Math.random();

  if (random < 0.10) {
    return {
      batterName: striker,
      bowlerName: bowler,
      runs: 0,
      extras: 1,
      extraType: "wide",
      wicket: false,
      dismissalType: null
    };
  }

  if (random < 0.18) {
    return {
      batterName: striker,
      bowlerName: bowler,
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
    batterName: striker,
    bowlerName: bowler,
    runs,
    extras: 0,
    extraType: "none",
    wicket: false,
    dismissalType: null
  };
};

const rotateStrike = (state) => {
  const temp = state.strikerIndex;
  state.strikerIndex = state.nonStrikerIndex;
  state.nonStrikerIndex = temp;
};

const updatePlayerState = (state, ball, match) => {
  // Replace dismissed batter
  if (ball.wicket) {
    if (state.nextBatterIndex < state.batters.length) {
      state.strikerIndex = state.nextBatterIndex;
      state.nextBatterIndex++;
    }
  } else if (ball.legal && ball.runs % 2 === 1) {
    // Rotate strike after odd runs
    rotateStrike(state);
  }

  // Change strike at the end of a completed over
  if (ball.legal && match.legalBalls > 0 &&
      match.legalBalls % 6 === 0) {
    rotateStrike(state);

    // Select a new bowler for the next over
    state.bowlerIndex =
      Math.floor(match.legalBalls / 6) % state.bowlers.length;
  }
};

export const startSimulator = async (matchId) => {
  if (activeSimulators.has(matchId)) {
    console.log(`Simulator already running for ${matchId}`);
    return;
  }

  const match = await Match.findById(matchId);

  if (!match) throw new Error("Match not found");
  if (match.status !== "live") throw new Error("Match is not live");

  const state = createPlayerState(match);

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
        return;
      }

      const delivery = generateDelivery(state);

      const result = await processDelivery(matchId, delivery);

      if (!result) {
        throw new Error("Delivery processing returned no result");
      }

      updatePlayerState(
        state,
        result.ballData,
        result.updatedMatch
      );

      console.log(
        `[${matchId}] ${result.ballData.batterName} vs ${result.ballData.bowlerName}`
      );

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
      console.error(`Simulator error for ${matchId}:`, error.message);
    }

    if (simulator.running) {
      simulator.timer = setTimeout(runNextBall, 3000);
    }
  };

  runNextBall();
};

export const stopSimulator = (matchId) => {
  const simulator = activeSimulators.get(matchId);

  if (!simulator) return;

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
