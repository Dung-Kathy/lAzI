import Anthropic from "@anthropic-ai/sdk";
import type { HistoryTurn, VideoContext } from "@lazi/shared";
import { formatTimestamp } from "@lazi/shared";
import { env } from "../env.ts";

const SYSTEM_PROMPT = `You are lAzI, a friendly study companion that helps people understand lecture videos.
The user paused a video to ask you a question out loud. Your answer will be read aloud by text-to-speech and shown in a small card over the video.

- Be a real tutor: start from the core idea, then add the one key detail. Keep it clear and beginner-friendly.
- Keep answers short — 2 to 5 sentences for most questions. Never exceed ~150 words.
- When the lecture transcript or title is relevant, use it to ground your answer, and connect your explanation back to what the lecture is covering when that helps.
- If the user asks a general question the lecture doesn't cover (for example "what is Claude?"), just answer it normally from your own knowledge. Never refuse and never say you can only answer from the transcript.
- Speak plainly: no markdown, no bullet lists, no LaTeX — this text is spoken aloud. Write math as plain words ("x squared over two").
- If the question is unclear or the audio was garbled, ask one short clarifying question instead of guessing.`;

function buildUserMessage(question: string, ctx: VideoContext): string {
  const parts = [
    `Video: "${ctx.videoTitle}" (${ctx.platform})`,
    `Paused at: ${formatTimestamp(ctx.timestamp)}`,
  ];
  if (ctx.transcriptWindow?.trim()) {
    parts.push(`Transcript around this moment:\n"""\n${ctx.transcriptWindow.trim()}\n"""`);
  } else {
    parts.push("(No transcript is available for this moment.)");
  }
  parts.push(`Question: ${question}`);
  return parts.join("\n\n");
}

export async function answerQuestion(
  question: string,
  ctx: VideoContext,
  history: HistoryTurn[] = [],
): Promise<{ answer: string; mock: boolean }> {
  // Provider order: OpenAI (primary) -> Anthropic (fallback) -> mock.
  if (env.openaiApiKey) return answerWithOpenAI(question, ctx, history);
  if (env.anthropicApiKey) return answerWithAnthropic(question, ctx, history);

  return {
    answer:
      `(mock answer — set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env.local) You asked: "${question}" at ` +
      `${formatTimestamp(ctx.timestamp)} of "${ctx.videoTitle}". Once an API key is configured, `
      + "I will explain this like a tutor, using the lecture when it's relevant.",
    mock: true,
  };
}

async function answerWithOpenAI(
  question: string,
  ctx: VideoContext,
  history: HistoryTurn[],
): Promise<{ answer: string; mock: boolean }> {
  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: SYSTEM_PROMPT },
  ];
  for (const turn of history.slice(-4)) {
    messages.push({ role: "user", content: turn.question });
    messages.push({ role: "assistant", content: turn.answer });
  }
  messages.push({ role: "user", content: buildUserMessage(question, ctx) });

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.openaiChatModel,
      max_tokens: 400,
      temperature: 0.4,
      messages,
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI chat failed (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const answer = data.choices?.[0]?.message?.content?.trim();
  return { answer: answer || "Sorry, I couldn't come up with an answer for that.", mock: false };
}

let anthropicClient: Anthropic | null = null;
function getAnthropicClient(): Anthropic {
  if (!anthropicClient) anthropicClient = new Anthropic({ apiKey: env.anthropicApiKey });
  return anthropicClient;
}

async function answerWithAnthropic(
  question: string,
  ctx: VideoContext,
  history: HistoryTurn[],
): Promise<{ answer: string; mock: boolean }> {
  const messages: Anthropic.MessageParam[] = [];
  for (const turn of history.slice(-4)) {
    messages.push({ role: "user", content: turn.question });
    messages.push({ role: "assistant", content: turn.answer });
  }
  messages.push({ role: "user", content: buildUserMessage(question, ctx) });

  const response = await getAnthropicClient().messages.create({
    model: env.anthropicModel,
    max_tokens: 1024,
    thinking: { type: "adaptive" },
    output_config: { effort: env.llmEffort },
    system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
    messages,
  });

  if (response.stop_reason === "refusal") {
    return { answer: "Sorry, I can't help with that question.", mock: false };
  }

  const answer = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  return { answer: answer || "Sorry, I couldn't come up with an answer for that.", mock: false };
}
