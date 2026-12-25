
import Ball from "../models/ball.js";
import Prediction from "../models/prediction.js";
import { calculatePredictionPoints } from "../utils/predictionEngine.js";

export const scoreOverPredictions = async (matchId, innings, over) => {
  const balls = await Ball.find({
    matchId,
    innings,
    over
  }).lean();

  const legalBalls = balls.filter(ball => ball.legal).length;

  if (legalBalls < 6) {
    return;
  }

  const actualRuns = balls.reduce(
    (total, ball) => total + ball.totalRuns,
    0
  );

  const predictions = await Prediction.find({
    matchId,
    innings,
    over,
    status: "pending"
  });

  for (const prediction of predictions) {
    const points = calculatePredictionPoints(
      prediction.bucket,
      actualRuns
    );

    prediction.actualRuns = actualRuns;
    prediction.points = points;
    prediction.status = "scored";

    await prediction.save();
  }

  console.log(
    `Over ${over} completed. Actual runs: ${actualRuns}. Predictions scored: ${predictions.length}`
  );
};
