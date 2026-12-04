// Scoped styles, injected with one <style> element so the bundle stays a single index.mjs.
// Dark, ecto-teal and brass, matching Séance Proxy. The custom properties also re-theme the
// SDK components rendered inside .sf-root.

export const CSS = `
.sf-root {
  --sf-bg: #0c0a09;
  --sf-card: #1b110b;
  --sf-raised: #2a1a11;
  --sf-line: #3a2619;
  --sf-line-strong: #4a3121;
  --sf-text: #ede3cc;
  --sf-body: #d8ccb2;
  --sf-muted: #b5a88e;
  --sf-ecto: #8bffcb;
  --sf-brass: #d8b36a;
  --sf-gilt: #f4d58d;
  --sf-amber: #ffb547;
  --sf-red: #ff5a6a;
  --sf-red-text: #ff8a95;
  --bg: var(--sf-bg);
  --card: var(--sf-card);
  --border: var(--sf-line);
  --text: var(--sf-text);
  --muted: var(--sf-muted);
  --accent: var(--sf-ecto);
  --accent-fg: var(--sf-bg);
  --accent-subtle: rgba(139, 255, 203, 0.12);
  --danger: var(--sf-red);
  --danger-subtle: rgba(255, 90, 106, 0.14);
  --ok: var(--sf-ecto);
  color-scheme: dark;
  background: radial-gradient(1200px 500px at 10% -10%, rgba(139, 255, 203, 0.06), transparent 60%), var(--sf-bg);
  color: var(--sf-body);
  min-height: 100%;
  display: flex;
  flex-direction: column;
  font-size: 14px;
}
.sf-body { padding: 0 24px 40px; display: flex; flex-direction: column; gap: 18px; overflow-y: auto; flex: 1; min-height: 0; max-width: 880px; }
.sf-body > section { display: flex; flex-direction: column; gap: 10px; }

/* status line */
.sf-status { display: flex; align-items: center; gap: 10px; padding-top: 2px; color: var(--sf-text); font-size: 14px; line-height: 1.4; }
.sf-status.off { color: var(--sf-red-text); }
.sf-status.wait { color: var(--sf-amber); }
.sf-dot { width: 10px; height: 10px; border-radius: 50%; background: #5a4635; flex: none; }
.sf-dot.ok { background: var(--sf-ecto); box-shadow: 0 0 8px rgba(139, 255, 203, 0.8); }
.sf-dot.off { background: var(--sf-red); box-shadow: 0 0 6px rgba(255, 90, 106, 0.6); }
.sf-dot.wait { background: var(--sf-amber); animation: sf-pulse 1.6s ease-in-out infinite; }

/* plugs pulled banner */
.sf-banner { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 16px; border-radius: 14px; border: 1px solid var(--sf-red); background: rgba(255, 90, 106, 0.12); color: var(--sf-text); font-size: 14px; }
.sf-banner-title { color: var(--sf-red-text); font-weight: 700; font-size: 15px; margin-bottom: 2px; }

/* setup and settings */
.sf-setup { border-color: rgba(216, 179, 106, 0.55); }
.sf-settings { display: flex; flex-direction: column; gap: 14px; }
.sf-steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.sf-step { display: grid; grid-template-columns: 28px 1fr; gap: 12px; }
.sf-step-mark { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 13px; border: 1px solid var(--sf-line-strong); color: var(--sf-muted); }
.sf-step.done .sf-step-mark { background: var(--sf-ecto); border-color: var(--sf-ecto); color: var(--sf-bg); }
.sf-step.fail .sf-step-mark { border-color: var(--sf-amber); color: var(--sf-amber); }
.sf-step-body { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.sf-step-body p { margin: 0; }
.sf-step-title { color: var(--sf-text); font-weight: 600; font-size: 14px; line-height: 26px; }
.sf-form { display: grid; gap: 10px; grid-template-columns: 1fr 1fr; }
.sf-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sf-field label { font-size: 12px; color: var(--sf-muted); }
.sf-field input { min-height: 34px; border-radius: 8px; border: 1px solid var(--sf-line-strong); background: var(--sf-bg); color: var(--sf-text); padding: 0 10px; font-size: 13px; }
.sf-field .sf-hint { font-size: 12px; color: var(--sf-muted); }
.sf-more { border-top: 1px solid var(--sf-line); padding-top: 12px; }
.sf-more summary { cursor: pointer; color: var(--sf-body); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.sf-more-title { color: var(--sf-body); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.sf-panel { display: flex; flex-direction: column; gap: 16px; }
.sf-panel-head { display: flex; justify-content: space-between; align-items: center; }
.sf-panel-head h3 { margin: 0; }

/* waiting for you */
.sf-section-title { font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--sf-brass); margin: 0; font-weight: 600; display: flex; align-items: center; gap: 8px; }
.sf-count { background: var(--sf-amber); color: var(--sf-bg); border-radius: 999px; min-width: 20px; height: 20px; padding: 0 6px; display: inline-grid; place-items: center; font-size: 11px; letter-spacing: 0; }
.sf-cards { display: flex; flex-direction: column; gap: 12px; }
.sf-card { border: 1px solid rgba(216, 179, 106, 0.55); border-radius: 14px; background: linear-gradient(180deg, var(--sf-raised), var(--sf-card)); padding: 16px 18px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 0 24px rgba(139, 255, 203, 0.05); }
.sf-card-head { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; color: var(--sf-body); }
.sf-from { color: var(--sf-text); font-weight: 600; font-size: 15px; }
.sf-topic { color: var(--sf-brass); font-size: 12px; letter-spacing: 0.06em; }
.sf-timer { color: var(--sf-muted); font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sf-timer.soon { color: var(--sf-amber); font-weight: 600; }
.sf-question { margin: 0; color: var(--sf-text); font-family: "Special Elite", "Courier Prime", "Courier New", monospace; font-size: 17px; line-height: 1.45; }
.sf-label { font-size: 13px; color: var(--sf-muted); margin-bottom: 8px; }
.sf-suggest { display: flex; align-items: center; gap: 12px; }
.sf-confidence { color: var(--sf-muted); font-size: 13px; }
.sf-switch-to { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.sf-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.sf-chip {
  min-height: 28px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--sf-line-strong); background: transparent;
  color: var(--sf-body); font: 600 12px/1 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: 0.04em; cursor: pointer;
}
.sf-chip.big { min-height: 44px; padding: 0 22px; font-size: 18px; border-width: 2px; }
.sf-chip:hover:not(:disabled) { border-color: var(--sf-brass); color: var(--sf-gilt); }
.sf-chip[aria-pressed="true"], .sf-chip[aria-pressed="true"]:hover { background: var(--sf-ecto); border-color: var(--sf-ecto); color: var(--sf-bg); box-shadow: 0 0 12px rgba(139, 255, 203, 0.35); }
.sf-chip:disabled { cursor: default; opacity: 0.7; }
.sf-chip:focus-visible, .sf-root button:focus-visible, .sf-root input:focus-visible, .sf-root summary:focus-visible { outline: 2px solid var(--sf-ecto); outline-offset: 2px; }
.sf-hint-line { margin: 10px 0 0; color: var(--sf-body); font-size: 13px; }

.sf-actions { display: flex; gap: 8px; justify-content: flex-end; align-items: center; flex-wrap: wrap; }
.sf-actions.start { justify-content: flex-start; }
.sf-note { color: var(--sf-muted); font-size: 13px; margin: 0; }
.sf-warn { color: var(--sf-amber); font-size: 13px; margin: 0; }

/* emergency: pull my plugs */
.sf-plugs { display: flex; align-items: center; justify-content: space-between; gap: 12px; border: 1px solid rgba(255, 90, 106, 0.55); border-radius: 12px; padding: 10px 14px; background: rgba(255, 90, 106, 0.05); }
.sf-plugs.pulled { background: rgba(255, 90, 106, 0.12); border-color: var(--sf-red); }
.sf-plugs-title { color: var(--sf-red-text); font-weight: 700; font-size: 14px; }
.sf-switch { position: relative; width: 46px; height: 26px; border-radius: 999px; border: 1px solid var(--sf-red); background: #2a1215; cursor: pointer; flex: none; padding: 0; }
.sf-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: var(--sf-red-text); transition: left 0.15s ease; }
.sf-switch[aria-checked="true"] { background: var(--sf-red); }
.sf-switch[aria-checked="true"]::after { left: 23px; background: #fff; }

/* recent calls */
.sf-recent { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.sf-recent li { display: grid; grid-template-columns: 56px 1fr auto auto; gap: 10px; align-items: center; padding: 6px 2px; border-top: 1px solid var(--sf-line); font-size: 13px; }
.sf-recent li:first-child { border-top: 0; }
.sf-recent .sf-who { color: var(--sf-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sf-meta { color: var(--sf-muted); font-size: 12px; }
.sf-value { font: 600 12px ui-monospace, "SF Mono", Menlo, monospace; color: var(--sf-ecto); }
@keyframes sf-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
@media (max-width: 720px) { .sf-form { grid-template-columns: 1fr; } .sf-body { padding: 0 14px 24px; } .sf-banner { flex-direction: column; align-items: flex-start; } }
@media (prefers-reduced-motion: reduce) {
  .sf-root *, .sf-root *::before, .sf-root *::after { animation: none !important; transition: none !important; }
}
`
