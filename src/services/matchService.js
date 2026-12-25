
import mongoose from "mongoose";
import Match from "../models/match.js";
import Ball from "../models/ball.js";
import { applyDelivery } from "../utils/cricketEngine.js";
import { broadcastBall } from "../socket/matchSocket.js";
import { scoreOverPredictions } from "./predictionService.js";
import { generateAndSaveCommentary } from "./commentaryWorker.js";

const processDelivery = async (matchId, delivery) => {
  const session = await mongoose.startSession();

  let processedResult;

  try {
    await session.withTransaction(async () => {
      const match = await Match.findById(matchId).session(session);

      if (!match) {
        throw new Error("Match not found");
      }

      const result = applyDelivery(match.toObject(), delivery);
      result.ballData.cycleId = match.cycleId || 1;
      const updatedMatch = { ...result.updatedMatch };

      let inningsTransitioned = false;
      let matchComplete = false;

      // First innings ends
      if (result.inningsComplete && match.innings === 1) {
        updatedMatch.firstInningsRuns = result.updatedMatch.totalRuns;
        updatedMatch.firstInningsWickets = result.updatedMatch.wickets;
        updatedMatch.firstInningsLegalBalls = result.updatedMatch.legalBalls;

        updatedMatch.target = result.updatedMatch.totalRuns + 1;

        // Start second innings
        updatedMatch.innings = 2;
        updatedMatch.totalRuns = 0;
        updatedMatch.wickets = 0;
        updatedMatch.legalBalls = 0;
        updatedMatch.runRate = 0;

        inningsTransitioned = true;
      }

      // Second innings ends
      if (match.innings === 2) {
        const firstInningsRuns = match.firstInningsRuns;
        const secondInningsRuns = result.updatedMatch.totalRuns;

        const targetReached =
          secondInningsRuns >= match.target;

        if (targetReached && result.updatedMatch.wickets < 10) {
          updatedMatch.status = "completed";
          updatedMatch.winner = match.teamB;

          const wicketsRemaining =
            10 - result.updatedMatch.wickets;

          updatedMatch.result =
            `${match.teamB} won by ${wicketsRemaining} wickets`;

          matchComplete = true;
        } else if (result.inningsComplete) {
          updatedMatch.status = "completed";

          if (secondInningsRuns > firstInningsRuns) {
            updatedMatch.winner = match.teamB;
            updatedMatch.result = `${match.teamB} won the match`;
          } else if (secondInningsRuns < firstInningsRuns) {
            updatedMatch.winner = match.teamA;

            const runsDifference =
              firstInningsRuns - secondInningsRuns;

            updatedMatch.result =
              `${match.teamA} won by ${runsDifference} runs`;
          } else {
            updatedMatch.winner = null;
            updatedMatch.result = "Match tied";
          }

          matchComplete = true;
        }
      }

      const update = await Match.updateOne(
        {
          _id: matchId,
          lastSeq: match.lastSeq,
          status: "live"
        },
        {
          $set: updatedMatch
        },
        {
          session,
          runValidators: true
        }
      );

      if (update.matchedCount !== 1) {
        throw new Error(
          "Match changed during delivery processing. Retry."
        );
      }

      await Ball.create(
        [result.ballData],
        { session }
      );

      processedResult = {
        ...result,
        updatedMatch: updatedMatch,
        inningsTransitioned,
        matchComplete
      };
    });

    // Broadcast only after successful transaction
    broadcastBall(matchId, processedResult.ballData);

    // Generate AI commentary
    generateAndSaveCommentary(processedResult.ballData);

    // Score predictions after a completed over
    if (
      processedResult.ballData.ball === 6 &&
      processedResult.ballData.legal
    ) {
      await scoreOverPredictions(
        matchId,
        processedResult.ballData.innings,
        processedResult.ballData.over
      );
    }

    return processedResult;

  } finally {
    await session.endSession();
  }
};

export default processDelivery;
