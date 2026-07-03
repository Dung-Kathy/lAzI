import type { FastifyInstance } from "fastify";
import type { SaveNoteRequest } from "@lazi/shared";
import { noteMarkdown } from "@lazi/shared";
import type { NoteStore } from "../services/store.ts";

export async function noteRoutes(app: FastifyInstance, opts: { store: NoteStore }) {
  const { store } = opts;

  app.post<{ Body: SaveNoteRequest }>("/api/notes", async (req, reply) => {
    const { context, question, answer } = req.body ?? ({} as SaveNoteRequest);
    if (!context?.videoUrl || !question || !answer) {
      return reply.code(400).send({ error: "Missing context, question, or answer" });
    }
    const markdown = noteMarkdown(context, question, answer);
    const note = await store.saveNote(context, question, answer, markdown);
    return reply.code(201).send(note);
  });

  app.get("/api/lectures", async () => store.listLectures());

  app.delete<{ Params: { id: string } }>("/api/notes/:id", async (req, reply) => {
    const deleted = await store.deleteNote(req.params.id);
    return reply.code(deleted ? 200 : 404).send({ deleted });
  });
}
