import { useEffect, useRef, useState } from "react";
import { formatTimestamp } from "@lazi/shared";
import { useOverlayStore } from "../store.ts";

const MicIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z" />
    <path d="M19 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V20H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-2.08A7 7 0 0 0 19 11Z" />
  </svg>
);

const SpinnerIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
    <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
  </svg>
);

/** Draggable position persisted for the session. */
function useDrag(initial: { x: number; y: number }) {
  const [pos, setPos] = useState(initial);
  const dragging = useRef(false);
  const moved = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    moved.current = false;
    offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    (e.target as Element).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const x = e.clientX - offset.current.x;
    const y = e.clientY - offset.current.y;
    if (Math.abs(x - pos.x) + Math.abs(y - pos.y) > 3) moved.current = true;
    setPos({
      x: Math.min(Math.max(4, x), window.innerWidth - 52),
      y: Math.min(Math.max(4, y), window.innerHeight - 52),
    });
  };
  const onPointerUp = () => {
    dragging.current = false;
  };

  return { pos, moved, handlers: { onPointerDown, onPointerMove, onPointerUp } };
}

export function App() {
  const store = useOverlayStore();
  const { pos, moved, handlers } = useDrag({
    x: window.innerWidth - 72,
    y: window.innerHeight - 140,
  });
  const [typed, setTyped] = useState("");

  // Auto-collapse the answer card back into the bubble after inactivity.
  useEffect(() => {
    if (store.state !== "answer") return;
    const timer = setTimeout(() => useOverlayStore.getState().dismiss(), 30_000);
    return () => clearTimeout(timer);
  }, [store.state, store.answer]);

  if (store.state === "hidden") return null;

  const bubbleClass =
    store.state === "listening"
      ? "lazi-bubble listening"
      : store.state === "thinking"
        ? "lazi-bubble thinking"
        : "lazi-bubble";

  const showCard = store.state === "answer" || store.state === "error" || store.state === "listening" || store.state === "thinking";

  const cardX = Math.min(pos.x, window.innerWidth - 336);
  const cardY = Math.max(8, pos.y - 8 - 240);

  const status =
    store.state === "listening"
      ? "Listening… click the bubble when you're done"
      : store.state === "thinking"
        ? "Thinking…"
        : store.state === "error"
          ? "Something went wrong"
          : "lAzI";

  return (
    <>
      {showCard && store.state !== "listening" && (
        <div className="lazi-card" style={{ left: cardX, top: cardY }}>
          <div className="lazi-card-header">
            <span className="lazi-dot" />
            <span className="lazi-status">{status}</span>
            {store.askedContext && (
              <span className="lazi-ts">{formatTimestamp(store.askedContext.timestamp)}</span>
            )}
            <button className="lazi-close" onClick={store.dismiss} title="Dismiss">
              ✕
            </button>
          </div>

          <div className="lazi-card-body">
            {store.state === "error" ? (
              <p className="lazi-error">{store.error}</p>
            ) : store.state === "thinking" ? (
              <p className="lazi-answer">Working on it…</p>
            ) : (
              <>
                {store.question && <p className="lazi-question">“{store.question}”</p>}
                <p className="lazi-answer">{store.answer}</p>
              </>
            )}
          </div>

          {(store.state === "error" || store.state === "answer") && (
            <div className="lazi-input-row">
              <input
                className="lazi-input"
                placeholder="Type a follow-up question…"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && typed.trim()) {
                    store.askText(typed);
                    setTyped("");
                  }
                  e.stopPropagation();
                }}
              />
            </div>
          )}

          {store.state === "answer" && (
            <div className="lazi-actions">
              <button
                className={store.noteSaved ? "lazi-btn lazi-btn-saved" : "lazi-btn lazi-btn-secondary"}
                onClick={store.saveNote}
                disabled={store.noteSaved}
              >
                {store.noteSaved ? "✓ Saved" : "Save note"}
              </button>
              <button className="lazi-btn lazi-btn-secondary" onClick={store.replayAudio}>
                Speak again
              </button>
              <button className="lazi-btn lazi-btn-primary" onClick={store.resume}>
                Resume video
              </button>
            </div>
          )}
        </div>
      )}

      <button
        className={bubbleClass}
        style={{ left: pos.x, top: pos.y }}
        {...handlers}
        onClick={() => {
          if (!moved.current) void store.toggleAsk();
        }}
        title="Ask lAzI (Alt+Space)"
      >
        {store.state === "thinking" ? <SpinnerIcon /> : <MicIcon />}
      </button>
    </>
  );
}
