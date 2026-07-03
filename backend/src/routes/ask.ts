import type { FastifyInstance } from "fastify";
import type { AskRequest, AskResponse } from "@lazi/shared";
import { answerQuestion } from "../services/llm.ts";
import { transcribe } from "../services/transcription.ts";
import { synthesizeSpeech } from "../services/tts.ts";

export async function askRoutes(app: FastifyInstance) {
  app.post<{ Body: AskRequest; Reply: AskResponse | { error: string } }>(
    "/api/ask",
    async (req, reply) => {
      const { question, audioBase64, audioMimeType, context, history } = req.body ?? ({} as AskRequest);

      if (!context?.videoUrl) {
        return reply.code(400).send({ error: "Missing video context" });
      }
      if (!question && !audioBase64) {
        return reply.code(400).send({ error: "Provide either `question` or `audioBase64`" });
      }

      const finalQuestion = question?.trim() || (await transcribe(audioBase64!, audioMimeType));
      if (!finalQuestion) {
        return reply.code(422).send({ error: "Could not understand the audio — please try again" });
      }

      const { answer, mock } = await answerQuestion(finalQuestion, context, history);
      const audio = await synthesizeSpeech(answer);

      const response: AskResponse = {
        question: finalQuestion,
        answer,
        mock,
        ...(audio ?? {}),
      };
      return reply.send(response);
    },
  );
}
