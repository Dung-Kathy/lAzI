import { createRoot } from "react-dom/client";
import { App } from "./overlay/App.tsx";
import { OVERLAY_CSS } from "./overlay/styles.ts";
import { transcripts, useOverlayStore } from "./store.ts";
import { findVideo } from "./videoController.ts";

/**
 * Content script entry. Mounts the lAzI overlay in a shadow root (so host
 * CSS can't interfere), shows the bubble whenever a video is present, and
 * keeps the caption collector attached to the active video.
 */

function mountOverlay() {
  if (document.getElementById("lazi-overlay-host")) return;

  const host = document.createElement("div");
  host.id = "lazi-overlay-host";
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = OVERLAY_CSS;
  shadow.appendChild(style);

  const container = document.createElement("div");
  container.className = "lazi-root";
  shadow.appendChild(container);

  document.documentElement.appendChild(host);
  createRoot(container).render(<App />);
}

function watchForVideo() {
  const check = () => {
    const video = findVideo();
    useOverlayStore.getState().setVisible(Boolean(video));
    if (video) transcripts.attach(video);
  };
  check();
  setInterval(check, 2000);
}

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === "LAZI_TOGGLE") {
    void useOverlayStore.getState().toggleAsk();
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    mountOverlay();
    watchForVideo();
  });
} else {
  mountOverlay();
  watchForVideo();
}
