
import Ball from "../models/ball.js";
import Match from "../models/match.js";

const getOvers = (legalBalls) => {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
};

const calculateInningsScorecard = (balls) => {
  const batters = new Map();
  const bowlers = new Map();

  let totalRuns = 0;
  let totalWickets = 0;
  let legalBalls = 0;

  let extras = {
    wides: 0,
    noBalls: 0,
    byes: 0,
    legByes: 0,
    total: 0
  };

  const fallOfWickets = [];

  for (const ball of balls) {
    totalRuns += ball.totalRuns;

    if (ball.legal) {
      legalBalls++;
    }

    if (ball.wicket) {
      totalWickets++;
    }

    // Initialize batter
    if (!batters.has(ball.batterName)) {
      batters.set(ball.batterName, {
        name: ball.batterName,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        out: false,
        dismissalType: null
      });
    }

    const batter = batters.get(ball.batterName);

    // Batter statistics
    batter.runs += ball.runs;

    // Wides do not count as balls faced.
    // No-balls do count as balls faced.
    if (ball.extraType !== "wide") {
      batter.balls++;
    }

    if (ball.runs === 4) batter.fours++;
    if (ball.runs === 6) batter.sixes++;

    if (ball.wicket) {
      batter.out = true;
      batter.dismissalType = ball.dismissalType;
    }

    // Initialize bowler
    if (!bowlers.has(ball.bowlerName)) {
      bowlers.set(ball.bowlerName, {
        name: ball.bowlerName,
        legalBalls: 0,
        runsConceded: 0,
        wickets: 0,
        wides: 0,
        noBalls: 0
      });
    }

    const bowler = bowlers.get(ball.bowlerName);

    // Bowling statistics
    if (ball.legal) {
      bowler.legalBalls++;
    }

    // Byes and leg-byes are not charged to the bowler.
    const bowlerRuns =
      ball.extraType === "bye" ||
      ball.extraType === "legBye"
        ? ball.runs
        : ball.totalRuns;

    // For normal deliveries, runs are charged to the bowler.
    // For byes and leg-byes, no runs are charged.
    bowler.runsConceded +=
      ball.extraType === "bye" ||
      ball.extraType === "legBye"
        ? 0
        : ball.totalRuns;

    if (ball.extraType === "wide") {
      bowler.wides += ball.extras;
    }

    if (ball.extraType === "noBall") {
      bowler.noBalls += ball.extras;
    }

    // Run-outs are not credited to the bowler.
    if (
      ball.wicket &&
      ball.dismissalType !== "runOut"
    ) {
      bowler.wickets++;
    }

    // Extras breakdown
    if (ball.extraType === "wide") {
      extras.wides += ball.extras;
    }

    if (ball.extraType === "noBall") {
      extras.noBalls += ball.extras;
    }

    if (ball.extraType === "bye") {
      extras.byes += ball.extras;
    }

    if (ball.extraType === "legBye") {
      extras.legByes += ball.extras;
    }

    // Fall of wickets
    if (ball.wicket) {
      fallOfWickets.push({
        wicket: totalWickets,
        score: totalRuns,
        batter: ball.batterName,
        over: `${ball.over}.${ball.ball}`
      });
    }
  }

  extras.total =
    extras.wides +
    extras.noBalls +
    extras.byes +
    extras.legByes;

  const batting = [...batters.values()].map((batter) => ({
    ...batter,
    strikeRate:
      batter.balls === 0
        ? 0
        : Number(
            ((batter.runs / batter.balls) * 100).toFixed(2)
          )
  }));

  const bowling = [...bowlers.values()].map((bowler) => ({
    ...bowler,
    overs: getOvers(bowler.legalBalls),
    economy:
      bowler.legalBalls === 0
        ? 0
        : Number(
            (
              (bowler.runsConceded * 6) /
              bowler.legalBalls
            ).toFixed(2)
          )
  }));

  return {
    totalRuns,
    wickets: totalWickets,
    legalBalls,
    overs: getOvers(legalBalls),
    runRate:
      legalBalls === 0
        ? 0
        : Number(
            ((totalRuns * 6) / legalBalls).toFixed(2)
          ),
    extras,
    batting,
    bowling,
    fallOfWickets
  };
};

export const getMatchScorecard = async (matchId) => {
  const match = await Match.findById(matchId).lean();

  if (!match) {
    throw new Error("Match not found");
  }

 const balls = await Ball.find({
  matchId,
  cycleId: match.cycleId || 1
})
  .sort({ seq: 1 })
  .lean();

  const firstInningsBalls = balls.filter(
    (ball) => ball.innings === 1
  );

  const secondInningsBalls = balls.filter(
    (ball) => ball.innings === 2
  );

  return {
    match: {
      matchId: match._id,
      teamA: match.teamA,
      teamB: match.teamB,
      status: match.status,
      winner: match.winner,
      result: match.result,
      target: match.target,
      innings: match.innings,
legalBalls: match.legalBalls,
totalRuns: match.totalRuns,
wickets: match.wickets,
runRate: match.runRate,
    },

    innings1: {
      battingTeam: match.teamA,
      bowlingTeam: match.teamB,
      ...calculateInningsScorecard(firstInningsBalls)
    },

    innings2: {
      battingTeam: match.teamB,
      bowlingTeam: match.teamA,
      ...calculateInningsScorecard(secondInningsBalls)
    }
  };
};
