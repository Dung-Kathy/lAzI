import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Lecture, LectureWithNotes, SavedNote, VideoContext } from "@lazi/shared";
import { env } from "../env.ts";

export interface NoteStore {
  saveNote(ctx: VideoContext, question: string, answer: string, markdown: string): Promise<SavedNote>;
  listLectures(): Promise<LectureWithNotes[]>;
  deleteNote(noteId: string): Promise<boolean>;
}

/* ------------------------------- Supabase ------------------------------- */

class SupabaseStore implements NoteStore {
  constructor(private db: SupabaseClient) {}

  private async upsertLecture(ctx: VideoContext): Promise<Lecture> {
    const { data: existing } = await this.db
      .from("lectures")
      .select("*")
      .eq("video_url", ctx.videoUrl)
      .maybeSingle();
    if (existing) return rowToLecture(existing);

    const { data, error } = await this.db
      .from("lectures")
      .insert({ video_url: ctx.videoUrl, video_title: ctx.videoTitle, platform: ctx.platform })
      .select()
      .single();
    if (error) throw new Error(`Supabase insert lecture failed: ${error.message}`);
    return rowToLecture(data);
  }

  async saveNote(ctx: VideoContext, question: string, answer: string, markdown: string) {
    const lecture = await this.upsertLecture(ctx);
    const { data, error } = await this.db
      .from("saved_notes")
      .insert({
        lecture_id: lecture.id,
        timestamp: ctx.timestamp,
        question,
        answer,
        note_content: markdown,
      })
      .select()
      .single();
    if (error) throw new Error(`Supabase insert note failed: ${error.message}`);
    return rowToNote(data);
  }

  async listLectures(): Promise<LectureWithNotes[]> {
    const { data: lectures, error } = await this.db
      .from("lectures")
      .select("*, saved_notes(*)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(`Supabase list failed: ${error.message}`);
    return (lectures ?? []).map((row: any) => ({
      ...rowToLecture(row),
      notes: (row.saved_notes ?? [])
        .map(rowToNote)
        .sort((a: SavedNote, b: SavedNote) => a.timestamp - b.timestamp),
    }));
  }

  async deleteNote(noteId: string) {
    const { error, count } = await this.db
      .from("saved_notes")
      .delete({ count: "exact" })
      .eq("id", noteId);
    if (error) throw new Error(`Supabase delete failed: ${error.message}`);
    return (count ?? 0) > 0;
  }
}

function rowToLecture(row: any): Lecture {
  return {
    id: row.id,
    videoUrl: row.video_url,
    videoTitle: row.video_title,
    platform: row.platform,
    createdAt: row.created_at,
  };
}

function rowToNote(row: any): SavedNote {
  return {
    id: row.id,
    lectureId: row.lecture_id,
    timestamp: Number(row.timestamp),
    question: row.question,
    answer: row.answer,
    markdown: row.note_content,
    createdAt: row.created_at,
  };
}

/* ------------------------- Local JSON file store ------------------------ */
/* Used when Supabase isn't configured, so the app works out of the box.    */

interface FileDb {
  lectures: Lecture[];
  notes: SavedNote[];
}

class FileStore implements NoteStore {
  private path = resolve(process.cwd(), "data/db.json");

  private load(): FileDb {
    if (!existsSync(this.path)) return { lectures: [], notes: [] };
    return JSON.parse(readFileSync(this.path, "utf8"));
  }

  private save(db: FileDb) {
    mkdirSync(dirname(this.path), { recursive: true });
    writeFileSync(this.path, JSON.stringify(db, null, 2), "utf8");
  }

  async saveNote(ctx: VideoContext, question: string, answer: string, markdown: string) {
    const db = this.load();
    let lecture = db.lectures.find((l) => l.videoUrl === ctx.videoUrl);
    if (!lecture) {
      lecture = {
        id: randomUUID(),
        videoUrl: ctx.videoUrl,
        videoTitle: ctx.videoTitle,
        platform: ctx.platform,
        createdAt: new Date().toISOString(),
      };
      db.lectures.push(lecture);
    }
    const note: SavedNote = {
      id: randomUUID(),
      lectureId: lecture.id,
      timestamp: ctx.timestamp,
      question,
      answer,
      markdown,
      createdAt: new Date().toISOString(),
    };
    db.notes.push(note);
    this.save(db);
    return note;
  }

  async listLectures(): Promise<LectureWithNotes[]> {
    const db = this.load();
    return db.lectures
      .map((lecture) => ({
        ...lecture,
        notes: db.notes
          .filter((n) => n.lectureId === lecture.id)
          .sort((a, b) => a.timestamp - b.timestamp),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async deleteNote(noteId: string) {
    const db = this.load();
    const before = db.notes.length;
    db.notes = db.notes.filter((n) => n.id !== noteId);
    this.save(db);
    return db.notes.length < before;
  }
}

export function createStore(): NoteStore {
  if (env.supabaseUrl && env.supabaseServiceRoleKey) {
    return new SupabaseStore(createClient(env.supabaseUrl, env.supabaseServiceRoleKey));
  }
  return new FileStore();
}
