import { create } from "zustand";
import type { HistoryTurn, VideoContext } from "@lazi/shared";
import { isNoteIntent } from "@lazi/shared";
import { api } from "../lib/api.ts";
import { Recorder } from "./recorder.ts";
import { TranscriptCollector } from "./transcriptCollector.ts";
import { findVideo, getContext, pauseVideo, resumeVideo } from "./videoController.ts";

export type OverlayState = "hidden" | "idle" | "listening" | "thinking" | "answer" | "error";

interface OverlayStore {
  state: OverlayState;
  question: string;
  answer: string;
  error: string;
  /** Context captured when the current question was asked. */
  askedContext: VideoContext | null;
  history: HistoryTurn[];
  noteSaved: boolean;
  wasPlaying: boolean;

  setVisible(visible: boolean): void;
  toggleAsk(): Promise<void>;
  askText(question: string): Promise<void>;
  saveNote(): Promise<void>;
  resume(): void;
  dismiss(): void;
  replayAudio(): void;
}

const recorder = new Recorder();
export const transcripts = new TranscriptCollector();

let currentAudio: HTMLAudioElement | null = null;
let lastAudio: { base64: string; mime: string } | null = null;

function playAudio(base64: string, mime: string) {
  currentAudio?.pause();
  lastAudio = { base64, mime };
  currentAudio = new Audio(`data:${mime};base64,${base64}`);
  currentAudio.play().catch(() => {
    /* Blocked by autoplay policy — the text answer is still visible. */
  });
}

export const useOverlayStore = create<OverlayStore>((set, get) => {
  async function submit(payload: { question?: string; audioBase64?: string; audioMimeType?: string }) {
    const video = findVideo();
    if (!video) {
      set({ state: "error", error: "No video found on this page." });
      return;
    }
    const context = getContext(video, transcripts.window(video.currentTime));
    set({ state: "thinking", askedContext: context, noteSaved: false });

    try {
      const res = await api.ask({ ...payload, context, history: get().history.slice(-3) });

      // Voice command: "note that down" saves the previous answer as a note.
      const prev = get().history[get().history.length - 1];
      if (!payload.question && isNoteIntent(res.question) && prev) {
        await api.saveNote({ context, question: prev.question, answer: prev.answer });
        set({ state: "answer", question: prev.question, answer: prev.answer, noteSaved: true });
        return;
      }

      set((s) => ({
        state: "answer",
        question: res.question,
        answer: res.answer,
        history: [...s.history, { question: res.question, answer: res.answer }].slice(-6),
      }));
      if (res.audioBase64) playAudio(res.audioBase64, res.audioMimeType ?? "audio/mpeg");
    } catch (err) {
      set({
        state: "error",
        error:
          err instanceof Error && /Failed to fetch/.test(err.message)
            ? "Can't reach the lAzI backend. Is it running? (npm run dev in Projects/)"
            : err instanceof Error
              ? err.message
              : "Something went wrong.",
      });
    }
  }

  return {
    state: "hidden",
    question: "",
    answer: "",
    error: "",
    askedContext: null,
    history: [],
    noteSaved: false,
    wasPlaying: false,

    setVisible(visible) {
      const { state } = get();
      if (visible && state === "hidden") set({ state: "idle" });
      if (!visible && state !== "hidden") set({ state: "hidden" });
    },

    async toggleAsk() {
      const { state } = get();

      if (state === "listening") {
        // Second press: stop recording and submit.
        try {
          const audio = await recorder.stop();
          await submit(audio);
        } catch {
          set({ state: "idle" });
        }
        return;
      }

      if (state === "thinking") return; // ignore while processing

      const video = findVideo();
      if (!video) {
        set({ state: "error", error: "No video found on this page." });
        return;
      }
      const wasPlaying = pauseVideo(video);
      currentAudio?.pause();
      try {
        await recorder.start();
        recorder.onAutoStop = () => void get().toggleAsk();
        set({ state: "listening", wasPlaying, error: "" });
      } catch {
        set({
          state: "error",
          wasPlaying,
          error: "Microphone access was denied. Allow the mic for this site, or type your question.",
        });
      }
    },

    async askText(question) {
      if (!question.trim()) return;
      const video = findVideo();
      if (video) set({ wasPlaying: pauseVideo(video) });
      await submit({ question: question.trim() });
    },

    async saveNote() {
      const { askedContext, question, answer, noteSaved } = get();
      if (!askedContext || !answer || noteSaved) return;
      await api.saveNote({ context: askedContext, question, answer });
      set({ noteSaved: true });
    },

    resume() {
      currentAudio?.pause();
      const video = findVideo();
      if (video) resumeVideo(video);
      set({ state: "idle" });
    },

    dismiss() {
      if (recorder.isRecording) recorder.cancel();
      currentAudio?.pause();
      set({ state: "idle", error: "" });
    },

    replayAudio() {
      if (lastAudio) playAudio(lastAudio.base64, lastAudio.mime);
    },
  };
});
