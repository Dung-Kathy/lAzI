/**
 * Overlay styles, injected into the shadow root so host-site CSS can't leak
 * in (or out). Palette and geometry follow the lAzI design system:
 * lAzI Blue #3B82F6, slate text, 12px radii, 200ms ease-out motion.
 */
export const OVERLAY_CSS = /* css */ `
:host {
  all: initial;
}
* {
  box-sizing: border-box;
  font-family: "Inter", -apple-system, "Segoe UI", Roboto, sans-serif;
}

.lazi-root {
  position: fixed;
  z-index: 2147483646;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
}

/* ---------- Floating bubble ---------- */
.lazi-bubble {
  position: fixed;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid transparent;
  background: #3B82F6;
  color: #fff;
  opacity: 0.75;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -1px rgba(0,0,0,.06);
  transition: opacity .2s ease-out, transform .2s ease-out;
  user-select: none;
}
.lazi-bubble:hover { opacity: 1; transform: scale(1.06); }
.lazi-bubble svg { width: 20px; height: 20px; }

.lazi-bubble.listening {
  opacity: 1;
  background: #fff;
  color: #3B82F6;
  border-color: #3B82F6;
  animation: lazi-pulse 1.2s ease-out infinite;
}
.lazi-bubble.thinking { opacity: 1; }
.lazi-bubble.thinking svg { animation: lazi-spin 1s linear infinite; }

@keyframes lazi-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(59,130,246,.45); }
  70%  { box-shadow: 0 0 0 14px rgba(59,130,246,0); }
  100% { box-shadow: 0 0 0 0 rgba(59,130,246,0); }
}
@keyframes lazi-spin { to { transform: rotate(360deg); } }

/* ---------- Answer card ---------- */
.lazi-card {
  position: fixed;
  width: 320px;
  max-height: 420px;
  display: flex;
  flex-direction: column;
  background: rgba(255,255,255,.97);
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,.15), 0 4px 6px -2px rgba(0,0,0,.06);
  overflow: hidden;
  animation: lazi-in .2s ease-out;
}
@keyframes lazi-in {
  from { opacity: 0; transform: translateY(8px) scale(.98); }
  to   { opacity: 1; transform: none; }
}

.lazi-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid #F1F5F9;
}
.lazi-card-header .lazi-dot {
  width: 8px; height: 8px; border-radius: 50%; background: #3B82F6;
  flex: none;
}
.lazi-card-header .lazi-status {
  font-size: 12px; font-weight: 500; color: #3B82F6;
}
.lazi-card-header .lazi-ts {
  margin-left: auto;
  font-size: 12px;
  font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
  color: #64748B;
}
.lazi-close {
  border: none; background: none; color: #64748B; cursor: pointer;
  font-size: 14px; line-height: 1; padding: 2px 4px; border-radius: 4px;
}
.lazi-close:hover { background: #F8FAFC; color: #1E293B; }

.lazi-card-body { padding: 12px; overflow-y: auto; }
.lazi-question { font-size: 12px; color: #64748B; margin: 0 0 8px; }
.lazi-answer { font-size: 14px; line-height: 1.55; color: #1E293B; margin: 0; white-space: pre-wrap; }
.lazi-error { font-size: 13px; color: #B91C1C; margin: 0; }

.lazi-input-row { display: flex; gap: 6px; padding: 0 12px 10px; }
.lazi-input {
  flex: 1; font-size: 13px; color: #1E293B;
  border: 1px solid #E2E8F0; border-radius: 8px; padding: 7px 10px;
  outline: none; background: #fff;
}
.lazi-input:focus { border-color: #3B82F6; }

.lazi-actions {
  display: flex; gap: 6px; padding: 10px 12px;
  border-top: 1px solid #F1F5F9; background: #F8FAFC;
}
.lazi-btn {
  flex: 1;
  border: none; border-radius: 8px; padding: 8px 10px;
  font-size: 12px; font-weight: 500; cursor: pointer;
  transition: background .15s ease-out, color .15s ease-out;
}
.lazi-btn-primary { background: #3B82F6; color: #fff; }
.lazi-btn-primary:hover { background: #2563EB; }
.lazi-btn-secondary { background: #fff; color: #1E293B; border: 1px solid #E2E8F0; }
.lazi-btn-secondary:hover { border-color: #94A3B8; }
.lazi-btn-saved { background: #10B981; color: #fff; cursor: default; }
.lazi-btn:disabled { opacity: .6; cursor: default; }

.lazi-hint { font-size: 11px; color: #64748B; padding: 0 12px 10px; margin: 0; }
`;
