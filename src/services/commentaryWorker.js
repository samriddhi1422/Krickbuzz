
import Ball from "../models/ball.js";
import { generateCommentary } from "./commentaryService.js";
import { broadcastCommentary } from "../socket/matchSocket.js";

import {
  getCooldownRemaining,
  isGroqRateLimit,
  registerGroqRateLimit,
  waitForGroqCooldown
} from "./groqRateLimit.js";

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
      if (isGroqRateLimit(error)) {
        registerGroqRateLimit(error);

        // Do not retry the same ball immediately.
        // Keep it at the front of the queue for after cooldown.
        commentaryQueue.unshift(ballData);

        return;
      }

      attempts++;

      if (attempts <= MAX_RETRIES) {
        console.error(
          `Commentary attempt ${attempts} failed:`,
          error.message
        );

        await sleep(REQUEST_INTERVAL);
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
      // Both AI features respect the same cooldown.
      const cooldown = getCooldownRemaining();

      if (cooldown > 0) {
        console.log(
          `Commentary waiting for shared Groq cooldown: ${Math.ceil(cooldown / 1000)} seconds.`
        );

        await waitForGroqCooldown();
      }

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
