
import groq from "../config/groq.js";
import { containsDirectThreat } from "../utils/unsafeWords.js";

export const moderateMessage = async (text) => {

  // First, detect obvious direct threats
  if (containsDirectThreat(text)) {
    return true;
  }

  // Then use Groq for contextual moderation
  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-safeguard-20b",
    response_format: { type: "json_object" },

    messages: [
      {
        role: "system",
        content: `
You moderate a public cricket fan chat.

Return {"violation": true} for:
- Threats or encouragement of violence
- Targeted harassment
- Hate speech
- Discriminatory slurs
- Sexual harassment

Return {"violation": false} for:
- Cricket discussions
- Friendly banter
- Normal disagreement
- Sports criticism
- Celebrations

Return only valid JSON with a boolean violation field.
`
      },
      {
        role: "user",
        content: JSON.stringify({ message: text })
      }
    ]
  });

  const raw = response.choices[0]?.message?.content;

  if (!raw) {
    throw new Error("Empty moderation response");
  }

  const result = JSON.parse(raw);

  if (typeof result.violation !== "boolean") {
    throw new Error("Invalid moderation response");
  }

  return result.violation;
};
