import "./env.ts";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./env.ts";
import { askRoutes } from "./routes/ask.ts";
import { noteRoutes } from "./routes/notes.ts";
import { createStore } from "./services/store.ts";

const app = Fastify({
  logger: true,
  // Voice clips arrive as base64 JSON; allow up to ~15 MB bodies.
  bodyLimit: 15 * 1024 * 1024,
});

await app.register(cors, {
  origin: true,
  // @fastify/cors defaults to GET,HEAD,POST — DELETE must be opted in or the
  // notes-dashboard delete preflight is blocked by the browser.
  methods: ["GET", "HEAD", "POST", "DELETE", "OPTIONS"],
});

app.get("/health", async () => ({
  ok: true,
  llm: Boolean(env.anthropicApiKey),
  stt: env.deepgramApiKey ? "deepgram" : env.openaiApiKey ? "openai" : "mock",
  tts: env.elevenLabsApiKey ? "elevenlabs" : env.openaiApiKey ? "openai" : "none",
  db: env.supabaseUrl ? "supabase" : "local-file",
}));

await app.register(askRoutes);
await app.register(noteRoutes, { store: createStore() });

app.setErrorHandler((err: Error & { statusCode?: number }, _req, reply) => {
  app.log.error(err);
  reply.code(err.statusCode ?? 500).send({ error: err.message });
});

try {
  await app.listen({ port: env.port, host: "127.0.0.1" });
  console.log(`lAzI backend listening on http://127.0.0.1:${env.port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
