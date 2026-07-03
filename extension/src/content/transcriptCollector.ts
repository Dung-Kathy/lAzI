/**
 * Best-effort caption collector. lAzI grounds answers in the transcript when
 * it can get one without special permissions:
 *
 *  1. HTML5 text tracks (video.textTracks) — Coursera, Udemy and most
 *     standard players expose captions here.
 *  2. Rendered caption DOM (.ytp-caption-segment) — YouTube paints captions
 *     into the page instead of exposing text tracks, so we watch the DOM.
 *
 * Entries accumulate into a rolling buffer keyed to video.currentTime; when a
 * question is asked we return a window of text around the current timestamp.
 * Captions must be enabled on the player for collection to work — the popup
 * documents this limitation.
 */

interface CaptionEntry {
  t: number;
  text: string;
}

const MAX_ENTRIES = 600;

export class TranscriptCollector {
  private entries: CaptionEntry[] = [];
  private video: HTMLVideoElement | null = null;
  private trackCleanups: (() => void)[] = [];
  private domObserver: MutationObserver | null = null;
  private lastDomText = "";

  attach(video: HTMLVideoElement): void {
    if (this.video === video) return;
    this.detach();
    this.video = video;
    this.attachTextTracks(video);
    this.attachYouTubeCaptionDom(video);
  }

  private push(text: string): void {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean || !this.video) return;
    const last = this.entries[this.entries.length - 1];
    if (last && last.text === clean) return;
    this.entries.push({ t: this.video.currentTime, text: clean });
    if (this.entries.length > MAX_ENTRIES) {
      this.entries.splice(0, this.entries.length - MAX_ENTRIES);
    }
  }

  private attachTextTracks(video: HTMLVideoElement): void {
    const hook = () => {
      for (const track of Array.from(video.textTracks)) {
        if (track.kind !== "subtitles" && track.kind !== "captions") continue;
        // "hidden" still fires cue events without rendering anything extra.
        if (track.mode === "disabled") track.mode = "hidden";
        const onCueChange = () => {
          for (const cue of Array.from(track.activeCues ?? [])) {
            const text = (cue as VTTCue).text?.replace(/<[^>]+>/g, "");
            if (text) this.push(text);
          }
        };
        track.addEventListener("cuechange", onCueChange);
        this.trackCleanups.push(() => track.removeEventListener("cuechange", onCueChange));
      }
    };
    hook();
    video.textTracks.addEventListener?.("addtrack", hook);
    this.trackCleanups.push(() => video.textTracks.removeEventListener?.("addtrack", hook));
  }

  private attachYouTubeCaptionDom(_video: HTMLVideoElement): void {
    this.domObserver = new MutationObserver(() => {
      const segments = document.querySelectorAll(".ytp-caption-segment");
      if (segments.length === 0) return;
      const text = [...segments].map((s) => s.textContent ?? "").join(" ").trim();
      if (text && text !== this.lastDomText) {
        this.lastDomText = text;
        this.push(text);
      }
    });
    this.domObserver.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }

  /** Transcript text from `before` seconds behind to `after` seconds ahead of `timestamp`. */
  window(timestamp: number, before = 120, after = 10): string | undefined {
    const slice = this.entries.filter(
      (e) => e.t >= timestamp - before && e.t <= timestamp + after,
    );
    if (slice.length === 0) return undefined;
    return slice.map((e) => e.text).join(" ").slice(0, 4000);
  }

  detach(): void {
    for (const cleanup of this.trackCleanups) cleanup();
    this.trackCleanups = [];
    this.domObserver?.disconnect();
    this.domObserver = null;
    this.video = null;
  }
}
