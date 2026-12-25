
import Ball from "../models/ball.js";
import { generateCommentary } from "./commentaryService.js";
import { broadcastCommentary } from "../socket/matchSocket.js";
const commentaryQueue = [];

let isProcessing = false;
let lastRequestTime = 0;

const REQUEST_INTERVAL = 7000;
const MAX_RETRIES = 2;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));


const saveCommentary = async (ballData) => {
  let attempts = 0;

  while (attempts <= MAX_RETRIES) {
    try {
      const commentary = await generateCommentary(ballData);

      if (!commentary) {
        throw new Error("Groq returned empty commentary");
      }

      const result = await Ball.updateOne(
        {
          matchId: ballData.matchId,
          seq: ballData.seq
        },
        {
          $set: { commentary }
        }
      );

      if (result.matchedCount === 0) {
        throw new Error("Ball not found in database");
      }

      broadcastCommentary(ballData.matchId, {
        matchId: ballData.matchId,
        seq: ballData.seq,
        innings: ballData.innings,
        commentary
      });

      console.log(
        `Commentary saved for ${ballData.matchId}, ball ${ballData.seq}: ${commentary}`
      );

      return;

    } catch (error) {
      attempts++;

      const isRateLimit =
        error.status === 429 ||
        error.message?.includes("rate_limit_exceeded");

      if (isRateLimit && attempts <= MAX_RETRIES) {
        const match = error.message.match(/try again in (\d+(?:\.\d+)?)s/i);

        const retryDelay = match
          ? Math.ceil(Number(match[1]) * 1000) + 1000
          : REQUEST_INTERVAL;

        console.log(
          `Groq rate limit reached. Retrying in ${retryDelay / 1000}s`
        );

        await sleep(retryDelay);
        continue;
      }

      console.error(
        `Commentary failed for ball ${ballData.seq}:`,
        error.message
      );

      return;
    }
  }
};


const processQueue = async () => {
  if (isProcessing) return;

  isProcessing = true;

  try {
    while (commentaryQueue.length > 0) {
      const elapsed = Date.now() - lastRequestTime;
      const remaining = REQUEST_INTERVAL - elapsed;

      if (remaining > 0) {
        await sleep(remaining);
      }

      const ballData = commentaryQueue.shift();

      lastRequestTime = Date.now();

      await saveCommentary(ballData);
    }
  } finally {
    isProcessing = false;

    // Handle items added as the worker was finishing.
    if (commentaryQueue.length > 0) {
      processQueue();
    }
  }
};

export const generateAndSaveCommentary = (ballData) => {
  commentaryQueue.push(ballData);

  console.log(
    `Commentary queued for ball ${ballData.seq}. Queue size: ${commentaryQueue.length}`
  );

  processQueue();
};
