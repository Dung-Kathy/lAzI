import { config } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

// Load .env.local from the backend dir or the Projects root, whichever exists.
for (const candidate of [
  resolve(process.cwd(), ".env.local"),
  resolve(process.cwd(), "../.env.local"),
]) {
  if (existsSync(candidate)) {
    config({ path: candidate });
    break;
  }
}

export const env = {
  port: Number(process.env.PORT ?? 8787),
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || undefined,
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-opus-4-8",
  llmEffort: (process.env.LLM_EFFORT || "medium") as "low" | "medium" | "high",
  deepgramApiKey: process.env.DEEPGRAM_API_KEY || undefined,
  openaiApiKey: process.env.OPENAI_API_KEY || undefined,
  openaiChatModel: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
  openaiSttModel: process.env.OPENAI_STT_MODEL || "gpt-4o-mini-transcribe",
  elevenLabsApiKey: process.env.ELEVENLABS_API_KEY || undefined,
  elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM",
  elevenLabsModelId: process.env.ELEVENLABS_MODEL_ID || "eleven_turbo_v2_5",
  openaiTtsModel: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts",
  openaiTtsVoice: process.env.OPENAI_TTS_VOICE || "alloy",
  supabaseUrl: process.env.SUPABASE_URL || undefined,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || undefined,
};
