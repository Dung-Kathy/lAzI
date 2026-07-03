import { env } from "../env.ts";

/**
 * Synthesizes the answer as spoken audio (MP3, base64).
 * Provider order: ElevenLabs -> OpenAI -> null (text-only mode).
 */
export async function synthesizeSpeech(
  text: string,
): Promise<{ audioBase64: string; audioMimeType: string } | null> {
  try {
    if (env.elevenLabsApiKey) return await synthesizeElevenLabs(text);
    if (env.openaiApiKey) return await synthesizeOpenAI(text);
  } catch (err) {
    // TTS is a nice-to-have; never fail the whole request over it.
    console.error("TTS failed, returning text-only answer:", err);
  }
  return null;
}

async function synthesizeElevenLabs(text: string) {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${env.elevenLabsVoiceId}?output_format=mp3_44100_64`,
    {
      method: "POST",
      headers: {
        "xi-api-key": env.elevenLabsApiKey!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, model_id: env.elevenLabsModelId }),
    },
  );
  if (!res.ok) {
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
  }
  const audio = Buffer.from(await res.arrayBuffer());
  return { audioBase64: audio.toString("base64"), audioMimeType: "audio/mpeg" };
}

async function synthesizeOpenAI(text: string) {
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.openaiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.openaiTtsModel,
      voice: env.openaiTtsVoice,
      input: text,
      response_format: "mp3",
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI TTS failed (${res.status}): ${await res.text()}`);
  }
  const audio = Buffer.from(await res.arrayBuffer());
  return { audioBase64: audio.toString("base64"), audioMimeType: "audio/mpeg" };
}
