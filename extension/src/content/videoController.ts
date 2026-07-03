import type { Platform, VideoContext } from "@lazi/shared";

/** Finds the most relevant <video> on the page (largest visible one). */
export function findVideo(): HTMLVideoElement | null {
  const videos = [...document.querySelectorAll("video")];
  if (videos.length === 0) return null;
  return videos.reduce((best, v) => {
    const area = v.getBoundingClientRect().width * v.getBoundingClientRect().height;
    const bestArea = best.getBoundingClientRect().width * best.getBoundingClientRect().height;
    return area > bestArea ? v : best;
  });
}

export function detectPlatform(): Platform {
  const host = location.hostname;
  if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(host)) return "youtube";
  if (host.includes("coursera")) return "coursera";
  if (host.includes("udemy")) return "udemy";
  return "generic";
}

export function getVideoTitle(): string {
  // YouTube exposes the watch title in a heading; fall back to document.title.
  const ytTitle = document.querySelector(
    "h1.ytd-watch-metadata yt-formatted-string, h1.title.ytd-video-primary-info-renderer",
  )?.textContent?.trim();
  return ytTitle || document.title.replace(/ - YouTube$/, "").trim();
}

export function getContext(video: HTMLVideoElement, transcriptWindow?: string): VideoContext {
  return {
    videoUrl: location.href.split("#")[0],
    videoTitle: getVideoTitle(),
    platform: detectPlatform(),
    timestamp: video.currentTime,
    transcriptWindow,
  };
}

export function pauseVideo(video: HTMLVideoElement): boolean {
  const wasPlaying = !video.paused;
  if (wasPlaying) video.pause();
  return wasPlaying;
}

export function resumeVideo(video: HTMLVideoElement): void {
  video.play().catch(() => {
    /* Autoplay policy can block this; the user can press play manually. */
  });
}
