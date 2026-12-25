
import processDelivery from "./matchService.js";
import Match from "../models/match.js";
import Ball from "../models/ball.js";
import { getSquad } from "../utils/playerSquad.js";

const activeSimulators = new Map();

// Create initial player state
const createPlayerState = (match) => {
  const battingTeam =
    match.innings === 1 ? match.teamA : match.teamB;

  const bowlingTeam =
    match.innings === 1 ? match.teamB : match.teamA;

  return {
    batters: getSquad(battingTeam),
    bowlers: getSquad(bowlingTeam),

    strikerIndex: 0,
    nonStrikerIndex: 1,
    nextBatterIndex: 2,

    bowlerIndex: 0
  };
};

// Reconstruct player state using saved ball history
const restorePlayerState = async (match) => {
  const state = createPlayerState(match);

 const balls = await Ball.find({
  matchId: match._id,
  cycleId: match.cycleId || 1,
  innings: match.innings
})
  .sort({ seq: 1 })
  .lean();

  let legalBalls = 0;

  for (const ball of balls) {
    // Identify the batter who faced this delivery
    const batterIndex = state.batters.indexOf(ball.batterName);

    if (batterIndex !== -1) {
      state.strikerIndex = batterIndex;
    }

    // Identify the bowler who delivered this ball
    const bowlerIndex = state.bowlers.indexOf(ball.bowlerName);

    if (bowlerIndex !== -1) {
      state.bowlerIndex = bowlerIndex;
    }

    // Handle dismissal
    if (ball.wicket) {
      if (state.nextBatterIndex < state.batters.length) {
        state.strikerIndex = state.nextBatterIndex;
        state.nextBatterIndex++;
      }
    } else if (ball.legal && ball.runs % 2 === 1) {
      // Odd runs rotate strike
      rotateStrike(state);
    }

    // Count legal deliveries
    if (ball.legal) {
      legalBalls++;

      // Rotate strike after a completed over
      if (legalBalls % 6 === 0) {
        rotateStrike(state);

        // Select next bowler
        state.bowlerIndex =
          Math.floor(legalBalls / 6) % state.bowlers.length;
      }
    }
  }

  console.log(
    `Restored match ${match._id}: ${balls.length} balls, ${legalBalls} legal deliveries`
  );

  console.log(
    `Striker: ${state.batters[state.strikerIndex]}, Non-striker: ${state.batters[state.nonStrikerIndex]}, Bowler: ${state.bowlers[state.bowlerIndex]}`
  );

  return state;
};

// Generate a random delivery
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

// Rotate striker and non-striker
const rotateStrike = (state) => {
  const temp = state.strikerIndex;

  state.strikerIndex = state.nonStrikerIndex;
  state.nonStrikerIndex = temp;
};

// Update player state after a new delivery
const updatePlayerState = (state, ball, match) => {
  if (ball.wicket) {
    if (state.nextBatterIndex < state.batters.length) {
      state.strikerIndex = state.nextBatterIndex;
      state.nextBatterIndex++;
    }
  } else if (ball.legal && ball.runs % 2 === 1) {
    rotateStrike(state);
  }

  if (
    ball.legal &&
    match.legalBalls > 0 &&
    match.legalBalls % 6 === 0
  ) {
    rotateStrike(state);

    state.bowlerIndex =
      Math.floor(match.legalBalls / 6) % state.bowlers.length;
  }
};

// Start or resume simulator
export const startSimulator = async (matchId) => {
  const id = String(matchId);

  if (activeSimulators.has(id)) {
    console.log(`Simulator already running for ${id}`);
    return;
  }

  const match = await Match.findById(id);

  if (!match) throw new Error("Match not found");
  if (match.status !== "live") throw new Error("Match is not live");

  let state = await restorePlayerState(match);

  const simulator = {
    timer: null,
    running: true
  };

  activeSimulators.set(id, simulator);

  console.log(`Simulator started/resumed for match: ${id}`);

  const runNextBall = async () => {
    if (!simulator.running) return;

    try {
      const currentMatch = await Match.findById(id);

      if (!currentMatch || currentMatch.status !== "live") {
        stopSimulator(id);
        return;
      }

      const delivery = generateDelivery(state);

      const result = await processDelivery(id, delivery);

      if (!result) {
        throw new Error("Delivery processing returned no result");
      }

      updatePlayerState(
        state,
        result.ballData,
        result.updatedMatch
      );

      console.log(
        `[${id}] ${result.ballData.batterName} vs ${result.ballData.bowlerName}`
      );

      console.log(
        `[${id}] Innings ${result.ballData.innings}, Ball ${result.ballData.seq}: ${result.ballData.totalRuns} runs`
      );

      if (result.inningsTransitioned) {
        const nextMatch = await Match.findById(id);

        state = createPlayerState(nextMatch);

        console.log(
          `[${id}] First innings complete. Target: ${nextMatch.target}`
        );

        console.log(`[${id}] Second innings started!`);
      }

    
if (result.matchComplete) {
  console.log(`[${id}] Match completed!`);

  if (id === "demo") {
    const freshMatch = await Match.findByIdAndUpdate(
      id,
      {
        $set: {
          status: "live",
          innings: 1,
          totalRuns: 0,
          wickets: 0,
          legalBalls: 0,
          runRate: 0,
          target: null,
          result: null,
          winner: null,
          firstInningsRuns: null,
          firstInningsWickets: null,
          firstInningsLegalBalls: null
        },
        $inc: {
          cycleId: 1
        }
      },
      { new: true }
    );

    state = createPlayerState(freshMatch);

    console.log(
      `[demo] New cycle ${freshMatch.cycleId} started`
    );
  } else {
    stopSimulator(id);
    return;
  }
}


    } catch (error) {
      console.error(`Simulator error for ${id}:`, error.message);
    }

    if (simulator.running) {
      simulator.timer = setTimeout(runNextBall, 3000);
    }
  };

  runNextBall();
};

// Stop simulator
export const stopSimulator = (matchId) => {
  const simulator = activeSimulators.get(String(matchId));

  if (!simulator) return;

  simulator.running = false;

  if (simulator.timer) {
    clearTimeout(simulator.timer);
  }

  activeSimulators.delete(String(matchId));

  console.log(`Simulator stopped: ${matchId}`);
};

// Get currently running simulators
export const getActiveSimulators = () => {
  return [...activeSimulators.keys()];
};
