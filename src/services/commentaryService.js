
import groq from "../config/groq.js";

export const generateCommentary = async (ball) => {
  const {
    batterName,
    bowlerName,
    runs = 0,
    extras = 0,
    extraType = "none",
    totalRuns = 0,
    wicket = false,
    dismissalType,
    innings,
    over,
    ball: ballNumber
  } = ball;

  const deliveryContext = {
    batter: batterName,
    bowler: bowlerName,
    innings,
    over,
    ball: ballNumber,
    batterRuns: runs,
    extras,
    extraType,
    totalRuns,
    wicket,
    dismissalType: wicket ? dismissalType : null
  };

  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",

    reasoning_format: "hidden",
    reasoning_effort: "low",

    messages: [
      {
        role: "system",
        content: `
You are the lead ball-by-ball cricket commentator for Krickbuzz Live.

Your task is to create exciting, natural and professional cricket commentary.

STRICT RULES:
1. Generate exactly ONE sentence.
2. Use ONLY the supplied delivery data.
3. Never invent catches, fielding actions, shot types, player emotions or match situations.
4. Always identify the batter and bowler naturally when their names are available.
5. Accurately distinguish batter runs, extras and total team runs.
6. Never describe a wicket unless wicket is true.
7. Never call a delivery a boundary unless the batter scored exactly 4 or 6 runs.
8. Do not confuse a wide or no-ball with a legal delivery.
9. Avoid repetitive phrases such as "What a shot!" and "That's a great delivery!"
10. Keep commentary engaging, concise and suitable for a live cricket broadcast.

COMMENTARY STYLE:
- Dot ball: Describe the delivery as a dot ball without inventing the shot.
- Single/double/triple: Clearly communicate the runs scored.
- Four: Build excitement around the boundary.
- Six: Use energetic language for the maximum.
- Wicket: Announce the dismissal clearly and mention the dismissal type only if provided.
- Wide/no-ball: Clearly identify the extra.
- Bye/leg bye: Mention the extras accurately without crediting them to the batter.

Return ONLY the commentary sentence.
`
      },
      {
        role: "user",
        content: `
DELIVERY DATA:
${JSON.stringify(deliveryContext)}

Write the commentary for this delivery.
`
      }
    ],

    temperature: 0.7,
    max_tokens: 100
  });

  const commentary =
    response.choices[0]?.message?.content?.trim();

  console.log("AI Commentary:", commentary);

  if (!commentary) {
    throw new Error("Groq returned empty commentary");
  }

  return commentary.replace(/^["']|["']$/g, "");
};
