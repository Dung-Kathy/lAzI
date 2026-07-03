/** Shared types between the lAzI extension and backend. */

export type Platform = "youtube" | "coursera" | "udemy" | "generic";

/** Context captured from the page at the moment a question is asked. */
export interface VideoContext {
  videoUrl: string;
  videoTitle: string;
  platform: Platform;
  /** Seconds into the video when the question was asked. */
  timestamp: number;
  /** Best-effort transcript/caption window around the timestamp. */
  transcriptWindow?: string;
}

export interface HistoryTurn {
  question: string;
  answer: string;
}

/** POST /api/ask request body. Provide either `question` (text) or `audioBase64`. */
export interface AskRequest {
  question?: string;
  audioBase64?: string;
  /** MIME type of the recorded audio, e.g. "audio/webm". */
  audioMimeType?: string;
  context: VideoContext;
  /** Recent Q&A turns for follow-up context (most recent last). */
  history?: HistoryTurn[];
}

export interface AskResponse {
  /** The user's question (transcribed if audio was sent). */
  question: string;
  answer: string;
  /** Base64 MP3 of the spoken answer, if a TTS provider is configured. */
  audioBase64?: string;
  audioMimeType?: string;
  /** True when no LLM key is configured and the answer is a mock. */
  mock?: boolean;
}

export interface Lecture {
  id: string;
  videoUrl: string;
  videoTitle: string;
  platform: Platform;
  createdAt: string;
}

export interface SavedNote {
  id: string;
  lectureId: string;
  timestamp: number;
  question: string;
  answer: string;
  /** Rendered markdown for export. */
  markdown: string;
  createdAt: string;
}

export interface SaveNoteRequest {
  context: VideoContext;
  question: string;
  answer: string;
}

export interface LectureWithNotes extends Lecture {
  notes: SavedNote[];
}

/** Formats a video timestamp in seconds as h:mm:ss / m:ss. */
export function formatTimestamp(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? h + ":" : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

/** Builds the markdown block stored for a saved note. */
export function noteMarkdown(ctx: VideoContext, question: string, answer: string): string {
  return [
    `## ${formatTimestamp(ctx.timestamp)} — ${ctx.videoTitle}`,
    "",
    `**Question:** ${question}`,
    "",
    `**Explanation:** ${answer}`,
    "",
    `[Watch this moment](${ctx.videoUrl}${ctx.platform === "youtube" ? `${ctx.videoUrl.includes("?") ? "&" : "?"}t=${Math.floor(ctx.timestamp)}s` : ""})`,
  ].join("\n");
}

/** True when a transcribed utterance is a "note this down" style command. */
export function isNoteIntent(text: string): boolean {
  return /^\s*(note|save|write)\b.*(down|this|that|it|note)?/i.test(text.trim()) &&
    /\b(note|save|write)\b/i.test(text) &&
    text.trim().split(/\s+/).length <= 8;
}
