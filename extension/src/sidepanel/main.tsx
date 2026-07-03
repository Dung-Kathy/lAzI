import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../styles/tailwind.css";
import type { LectureWithNotes, SavedNote } from "@lazi/shared";
import { formatTimestamp } from "@lazi/shared";
import { api } from "../lib/api.ts";

function Dashboard() {
  const [lectures, setLectures] = useState<LectureWithNotes[] | null>(null);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  const load = () => {
    api
      .listLectures()
      .then((data) => {
        setLectures(data);
        setError("");
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load notes"));
  };

  useEffect(load, []);

  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 1500);
  };

  const remove = async (note: SavedNote) => {
    try {
      await api.deleteNote(note.id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete note");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-lazi text-xs font-semibold text-white">
          lA
        </span>
        <h1 className="text-sm font-semibold text-slate-900">Saved notes</h1>
        <button
          onClick={load}
          className="ml-auto rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:border-slate-400"
        >
          Refresh
        </button>
      </header>

      <main className="space-y-4 p-4">
        {error && <p className="text-xs text-red-600">{error}</p>}
        {lectures?.length === 0 && (
          <p className="text-sm text-slate-500">
            No notes yet. While watching a video, ask lAzI a question and click{" "}
            <span className="font-medium">Save note</span> (or say “note that down”).
          </p>
        )}

        {lectures?.map((lecture) => (
          <section key={lecture.id} className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-3 py-2.5">
              <a
                href={lecture.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-slate-900 hover:text-lazi"
              >
                {lecture.videoTitle}
              </a>
              <p className="text-[11px] text-slate-400">
                {lecture.platform} · {lecture.notes.length} note{lecture.notes.length === 1 ? "" : "s"}
              </p>
            </div>

            <ul className="divide-y divide-slate-100">
              {lecture.notes.map((note) => (
                <li key={note.id} className="px-3 py-2.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-slate-400">
                      {formatTimestamp(note.timestamp)}
                    </span>
                    <p className="text-xs font-medium text-slate-700">{note.question}</p>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{note.answer}</p>
                  <div className="mt-1.5 flex gap-3 text-[11px]">
                    <button
                      onClick={() => copy(note.markdown, note.id)}
                      className="font-medium text-lazi hover:underline"
                    >
                      {copiedId === note.id ? "Copied ✓" : "Copy markdown"}
                    </button>
                    <button
                      onClick={() => remove(note)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Dashboard />
  </StrictMode>,
);
