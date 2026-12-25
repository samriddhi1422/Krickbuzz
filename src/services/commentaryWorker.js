
import Ball from "../models/ball.js";
import { generateCommentary } from "./commentaryService.js";

export const generateAndSaveCommentary = async (ballData) => {
  try {
    const commentary = await generateCommentary(ballData);

    if (!commentary) {
      console.error("Empty AI commentary");
      return;
    }

    await Ball.updateOne(
      {
        matchId: ballData.matchId,
        seq: ballData.seq
      },
      {
        $set: { commentary }
      }
    );

    console.log(
      `Commentary for ball ${ballData.seq}: ${commentary}`
    );

  } catch (error) {
    console.error(
      `Commentary generation failed for ball ${ballData.seq}:`,
      error.message
    );
  }
};
