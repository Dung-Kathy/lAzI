import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../styles/tailwind.css";
import { api, getBackendUrl, setBackendUrl } from "../lib/api.ts";

type Health = { ok: boolean; llm: boolean; stt: string; tts: string; db: string };

function Popup() {
  const [url, setUrl] = useState("");
  const [health, setHealth] = useState<Health | null>(null);
  const [checking, setChecking] = useState(true);

  const check = () => {
    setChecking(true);
    api
      .health()
      .then(setHealth)
      .catch(() => setHealth(null))
      .finally(() => setChecking(false));
  };

  useEffect(() => {
    getBackendUrl().then(setUrl);
    check();
  }, []);

  const openDashboard = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id != null && tab.windowId != null) {
      await chrome.sidePanel.open({ tabId: tab.id });
      window.close();
    }
  };

  return (
    <div className="w-80 bg-white p-4 text-slate-800">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lazi text-sm font-semibold text-white">
          lA
        </span>
        <div>
          <h1 className="text-base font-semibold text-slate-900">lAzI</h1>
          <p className="text-xs text-slate-500">Voice study companion</p>
        </div>
        <span
          className={`ml-auto h-2.5 w-2.5 rounded-full ${
            checking ? "bg-slate-300" : health?.ok ? "bg-emerald-500" : "bg-red-500"
          }`}
          title={health?.ok ? "Backend connected" : "Backend unreachable"}
        />
      </div>

      <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        <p className="font-medium text-slate-800">How to use</p>
        <p className="mt-1">
          On any video page, press <kbd className="rounded border border-slate-300 bg-white px-1">Alt</kbd>
          {" + "}
          <kbd className="rounded border border-slate-300 bg-white px-1">Space</kbd> or click the
          floating bubble, then ask your question out loud. Click again to stop. Say
          {" "}
          <em>“note that down”</em> to save the last answer.
        </p>
      </div>

      {health && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <Info label="AI" value={health.llm ? "Claude ✓" : "mock (no key)"} ok={health.llm} />
          <Info label="Voice in" value={health.stt} ok={health.stt !== "mock"} />
          <Info label="Voice out" value={health.tts} ok={health.tts !== "none"} />
          <Info label="Notes DB" value={health.db} ok />
        </div>
      )}
      {!health && !checking && (
        <p className="mt-3 text-xs text-red-600">
          Backend unreachable. Start it with <code className="rounded bg-slate-100 px-1">npm run dev</code> in
          the Projects folder.
        </p>
      )}

      <label className="mt-4 block text-xs font-medium text-slate-700">
        Backend URL
        <input
          className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-lazi"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onBlur={() => setBackendUrl(url).then(check)}
          placeholder="http://localhost:8787"
        />
      </label>

      <button
        onClick={openDashboard}
        className="mt-4 w-full rounded-lg bg-lazi py-2 text-sm font-medium text-white transition hover:bg-blue-600"
      >
        Open notes dashboard
      </button>
    </div>
  );
}

function Info({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="rounded-lg border border-slate-100 px-2 py-1.5">
      <p className="text-[10px] uppercase tracking-wide text-slate-400">{label}</p>
      <p className={ok ? "font-medium text-slate-700" : "font-medium text-amber-600"}>{value}</p>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Popup />
  </StrictMode>,
);
