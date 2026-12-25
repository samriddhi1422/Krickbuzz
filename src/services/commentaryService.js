import groq from "../config/groq.js";

export const generateCommentary = async (ball) => {
  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-20b",

    reasoning_format: "hidden",
    reasoning_effort: "low",

    messages: [
      {
        role: "system",
        content: `You are a professional cricket commentator.
Generate exactly ONE short sentence based ONLY on the delivery data.
Mention the runs or wicket accurately.
Never invent player actions, catches, boundaries or match situations.
Return only the commentary sentence.`
      },
      {
        role: "user",
        content: JSON.stringify(ball)
      }
    ],

    temperature: 0.5,
    max_tokens: 120
  });

  const commentary = response.choices[0]?.message?.content?.trim();

  console.log("Commentary response:", commentary);

  if (!commentary) {
    throw new Error("Groq returned empty commentary");
  }

  return commentary;
};