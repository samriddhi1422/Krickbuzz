
const threatPatterns = [
  /\b(i|we)\s+will\s+(find|hurt|kill|attack|beat)\s+you\b/i,
  /\b(i|we)\s+am going to\s+(hurt|kill|attack|beat)\s+you\b/i,
  /\b(i|we)\s+will\s+physically\s+hurt\s+you\b/i,
  /\b(going to|gonna)\s+(hurt|kill|attack|beat)\s+you\b/i
];

export const containsDirectThreat = (message) => {
  return threatPatterns.some(pattern => pattern.test(message));
};
