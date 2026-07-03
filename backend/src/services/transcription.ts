import { env } from "../env.ts";

/**
 * Transcribes a short audio clip to text. Audio is processed in memory only —
 * nothing is written to disk or stored (see the lAzI privacy policy).
 *
 * Provider order: Deepgram (lowest latency) -> OpenAI -> mock.
 */
export async function transcribe(audioBase64: string, mimeType = "audio/webm"): Promise<string> {
  const audio = Buffer.from(audioBase64, "base64");

  if (env.deepgramApiKey) return transcribeDeepgram(audio, mimeType);
  if (env.openaiApiKey) return transcribeOpenAI(audio, mimeType);

  return "(mock transcription — set DEEPGRAM_API_KEY or OPENAI_API_KEY in .env.local) Can you explain this part of the lecture?";
}

async function transcribeDeepgram(audio: Buffer, mimeType: string): Promise<string> {
  const res = await fetch(
    "https://api.deepgram.com/v1/listen?model=nova-3&smart_format=true",
    {
      method: "POST",
      headers: {
        Authorization: `Token ${env.deepgramApiKey}`,
        "Content-Type": mimeType,
      },
      body: audio,
    },
  );
  if (!res.ok) {
    throw new Error(`Deepgram transcription failed (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as {
    results?: { channels?: { alternatives?: { transcript?: string }[] }[] };
  };
  return data.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() ?? "";
}

async function transcribeOpenAI(audio: Buffer, mimeType: string): Promise<string> {
  const ext = mimeType.includes("ogg") ? "ogg" : mimeType.includes("mp4") ? "mp4" : "webm";
  const form = new FormData();
  form.append("model", env.openaiSttModel);
  form.append("file", new Blob([new Uint8Array(audio)], { type: mimeType }), `question.${ext}`);

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.openaiApiKey}` },
    body: form,
  });
  if (!res.ok) {
    throw new Error(`OpenAI transcription failed (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as { text?: string };
  return data.text?.trim() ?? "";
}
