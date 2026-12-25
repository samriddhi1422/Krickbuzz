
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

      // 1. Fetch the match
      const match = await Match.findById(matchId).session(session);

      if (!match) {
        throw new Error("Match not found");
      }

      // 2. Calculate delivery using cricket engine
      const result = applyDelivery(match.toObject(), delivery);

      // 3. Update scoreboard in MongoDB
      const updated = await Match.updateOne(
        {
          _id: matchId,
          lastSeq: match.lastSeq,
          status: "live"
        },
        {
          $set: result.updatedMatch
        },
        {
          session,
          runValidators: true
        }
      );

      if (updated.matchedCount !== 1) {
        throw new Error("Match changed during delivery processing. Retry.");
      }

      // 4. Save delivery in Ball collection
      await Ball.create(
        [result.ballData],
        { session }
      );

      processedResult = result;
    });
     broadcastBall(matchId, processedResult.ballData);
     // Generate commentary 
     generateAndSaveCommentary(processedResult.ballData);
       if (processedResult.ballData.ball === 6 && processedResult.ballData.legal) {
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
