
let cooldownUntil = 0;

const DEFAULT_COOLDOWN = 15 * 60 * 1000;

export const getCooldownRemaining = () => {
  return Math.max(0, cooldownUntil - Date.now());
};

export const isGroqRateLimit = (error) => {
  return (
    error.status === 429 ||
    error.statusCode === 429 ||
    error.message?.includes("rate_limit_exceeded")
  );
};

const getRetryDelay = (message = "") => {
  const match = message.match(
    /try again in\s+(?:(\d+(?:\.\d+)?)h)?\s*(?:(\d+(?:\.\d+)?)m)?\s*(?:(\d+(?:\.\d+)?)s)?/i
  );

  if (!match) return null;

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);

  const delay =
    (hours * 3600 + minutes * 60 + seconds) * 1000;

  return delay > 0 ? Math.ceil(delay) + 5000 : null;
};

export const registerGroqRateLimit = (error) => {
  const message = error.message || "";

  const isDailyLimit =
    /requests per day|\bRPD\b/i.test(message);

  const retryDelay = getRetryDelay(message);

  const delay = isDailyLimit
    ? retryDelay || DEFAULT_COOLDOWN
    : retryDelay || 7000;

  // Never shorten an existing cooldown.
  cooldownUntil = Math.max(
    cooldownUntil,
    Date.now() + delay
  );

  console.log(
    `Groq ${isDailyLimit ? "daily quota" : "rate limit"} reached. Shared cooldown: ${Math.ceil(getCooldownRemaining() / 1000)} seconds.`
  );

  return {
    isDailyLimit,
    retryAfterMs: getCooldownRemaining()
  };
};

export const waitForGroqCooldown = async () => {
  while (getCooldownRemaining() > 0) {
    await new Promise((resolve) =>
      setTimeout(resolve, getCooldownRemaining())
    );
  }
};
