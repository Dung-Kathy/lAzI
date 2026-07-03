import type {
  AskRequest,
  AskResponse,
  LectureWithNotes,
  SavedNote,
  SaveNoteRequest,
} from "@lazi/shared";

const DEFAULT_BACKEND_URL = "http://localhost:8787";

export async function getBackendUrl(): Promise<string> {
  try {
    const { laziBackendUrl } = await chrome.storage.sync.get("laziBackendUrl");
    return (laziBackendUrl as string | undefined)?.replace(/\/$/, "") || DEFAULT_BACKEND_URL;
  } catch {
    return DEFAULT_BACKEND_URL;
  }
}

export async function setBackendUrl(url: string): Promise<void> {
  try {
    await chrome.storage.sync.set({ laziBackendUrl: url.replace(/\/$/, "") });
  } catch {
    // Outside the extension (e.g. Vite dev in a normal browser tab).
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const base = await getBackendUrl();
  // Only send a JSON content-type when there's a body. A bodyless request
  // (e.g. DELETE) with content-type: application/json is rejected by Fastify
  // (FST_ERR_CTP_EMPTY_JSON_BODY).
  const headers = init?.body ? { "Content-Type": "application/json" } : undefined;
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: { ...headers, ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`lAzI backend error ${res.status}: ${body || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () =>
    request<{ ok: boolean; llm: boolean; stt: string; tts: string; db: string }>("/health"),
  ask: (body: AskRequest) =>
    request<AskResponse>("/api/ask", { method: "POST", body: JSON.stringify(body) }),
  saveNote: (body: SaveNoteRequest) =>
    request<SavedNote>("/api/notes", { method: "POST", body: JSON.stringify(body) }),
  listLectures: () => request<LectureWithNotes[]>("/api/lectures"),
  deleteNote: (id: string) =>
    request<{ deleted: boolean }>(`/api/notes/${id}`, { method: "DELETE" }),
};
