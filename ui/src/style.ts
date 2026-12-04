// Scoped styles, injected with one <style> element so the bundle stays a single index.mjs.
// Two palettes, picked by data-sf-theme on .sf-root from the SDK's useTheme():
//   dark  — midnight, ecto-teal and brass, matching Séance Proxy;
//   light — parchment: paper, dark ink, darker brass and green.
// Every text colour on every background below reaches at least 4.5:1 in both palettes.
// The .sf-root block maps our palette onto Crew's design tokens (--text, --text-strong,
// --accent, --ok-text...), so the SDK components rendered inside never take a text colour
// from Crew's theme while sitting on our background.

export const CSS = `
.sf-root[data-sf-theme="dark"] {
  --sf-bg: #0c0a09;
  --sf-card: #1b110b;
  --sf-raised: #2a1a11;
  --sf-line: #3a2619;
  --sf-line-strong: #4a3121;
  --sf-text: #ede3cc;
  --sf-body: #d8ccb2;
  --sf-muted: #b5a88e;
  --sf-ecto: #8bffcb;
  --sf-ecto-fg: #0c0a09;
  --sf-brass: #d8b36a;
  --sf-gilt: #f4d58d;
  --sf-amber: #ffb547;
  --sf-red: #ff5a6a;
  --sf-red-text: #ff8a95;
  --sf-dot-idle: #5a4635;
  --sf-switch-bg: #2a1215;
  --sf-wax: #ede3cc;
  --sf-wax-edge: #b5a88e;
  --sf-wick: #3a2619;
  --sf-halo: #ffb547;
  --sf-glow: rgba(139, 255, 203, 0.06);
  color-scheme: dark;
}
.sf-root[data-sf-theme="light"] {
  --sf-bg: #f3ead6;
  --sf-card: #fbf5e8;
  --sf-raised: #fffaf0;
  --sf-line: #dccaa5;
  --sf-line-strong: #b89c6a;
  --sf-text: #22170e;
  --sf-body: #3a2a1c;
  --sf-muted: #65513b;
  --sf-ecto: #0b6b45;
  --sf-ecto-fg: #fffaf0;
  --sf-brass: #7a5617;
  --sf-gilt: #5e420f;
  --sf-amber: #8f4a00;
  --sf-red: #b3261e;
  --sf-red-text: #9c1c24;
  --sf-dot-idle: #b89c6a;
  --sf-switch-bg: #f6dcd8;
  --sf-wax: #fffaf0;
  --sf-wax-edge: #b89c6a;
  --sf-wick: #3a2619;
  --sf-halo: #ffb547;
  --sf-glow: rgba(255, 181, 71, 0.10);
  color-scheme: light;
}
.sf-root {
  /* Crew's tokens, from our palette, for the SDK components inside the page. */
  --bg: var(--sf-bg);
  --bg-elevated: var(--sf-bg);
  --bg-hover: var(--sf-raised);
  --card: var(--sf-card);
  --card-fg: var(--sf-body);
  --text: var(--sf-text);
  --text-strong: var(--sf-text);
  --muted: var(--sf-muted);
  --muted-strong: var(--sf-body);
  --border: var(--sf-line);
  --border-strong: var(--sf-line-strong);
  --accent: var(--sf-ecto);
  --accent-fg: var(--sf-ecto-fg);
  --accent-hover: var(--sf-ecto);
  --accent-subtle: color-mix(in srgb, var(--sf-ecto) 12%, transparent);
  --accent-glow: color-mix(in srgb, var(--sf-ecto) 35%, transparent);
  --ring: var(--sf-ecto);
  --ok: var(--sf-ecto);
  --ok-fg: var(--sf-ecto-fg);
  --ok-subtle: color-mix(in srgb, var(--sf-ecto) 12%, transparent);
  --ok-text: var(--sf-ecto);
  --warn: var(--sf-amber);
  --warn-fg: var(--sf-bg);
  --warn-subtle: color-mix(in srgb, var(--sf-amber) 12%, transparent);
  --warn-text: var(--sf-amber);
  --danger: var(--sf-red);
  --danger-fg: var(--sf-bg);
  --danger-subtle: color-mix(in srgb, var(--sf-red) 12%, transparent);
  --danger-text: var(--sf-red-text);
  --aim: var(--sf-brass);
  --aim-fg: var(--sf-bg);
  --aim-subtle: color-mix(in srgb, var(--sf-brass) 12%, transparent);
  --sf-brass-edge: color-mix(in srgb, var(--sf-brass) 55%, transparent);
  background: radial-gradient(1200px 500px at 10% -10%, var(--sf-glow), transparent 60%), var(--sf-bg);
  color: var(--sf-body);
  min-height: 100%;
  display: flex;
  flex-direction: column;
  font-size: 14px;
}
.sf-body { padding: 20px 24px 40px; display: flex; flex-direction: column; gap: 18px; overflow-y: auto; flex: 1; min-height: 0; }
.sf-body > section { display: flex; flex-direction: column; gap: 10px; }

/* first row: status line and Settings */
.sf-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.sf-top > button { flex: none; }
.sf-status { display: flex; align-items: center; gap: 10px; min-width: 0; color: var(--sf-text); font-size: 14px; line-height: 1.4; }
.sf-status.off { color: var(--sf-red-text); }
.sf-status.wait { color: var(--sf-amber); }
.sf-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--sf-dot-idle); flex: none; }
.sf-dot.ok { background: var(--sf-ecto); box-shadow: 0 0 8px color-mix(in srgb, var(--sf-ecto) 80%, transparent); }
.sf-dot.off { background: var(--sf-red); box-shadow: 0 0 6px color-mix(in srgb, var(--sf-red) 60%, transparent); }
.sf-dot.wait { background: var(--sf-amber); animation: sf-pulse 1.6s ease-in-out infinite; }

/* plugs pulled banner */
.sf-banner { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 16px; border-radius: 14px; border: 1px solid var(--sf-red); background: color-mix(in srgb, var(--sf-red) 12%, var(--sf-bg)); color: var(--sf-text); font-size: 14px; }
.sf-banner-title { color: var(--sf-red-text); font-weight: 700; font-size: 15px; margin-bottom: 2px; }

/* setup and settings */
.sf-root .sf-setup { border-color: var(--sf-brass-edge); }
.sf-settings { display: flex; flex-direction: column; gap: 14px; }
.sf-steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.sf-step { display: grid; grid-template-columns: 28px 1fr; gap: 12px; }
.sf-step-mark { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; font-size: 13px; border: 1px solid var(--sf-line-strong); color: var(--sf-muted); }
.sf-step.done .sf-step-mark { background: var(--sf-ecto); border-color: var(--sf-ecto); color: var(--sf-ecto-fg); }
.sf-step.fail .sf-step-mark { border-color: var(--sf-amber); color: var(--sf-amber); }
.sf-step-body { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.sf-step-body p { margin: 0; }
.sf-step-title { color: var(--sf-text); font-weight: 600; font-size: 14px; line-height: 26px; }
.sf-form { display: grid; gap: 10px; grid-template-columns: 1fr 1fr; }
.sf-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sf-field label { font-size: 12px; color: var(--sf-muted); }
.sf-field input { min-height: 34px; border-radius: 8px; border: 1px solid var(--sf-line-strong); background: var(--sf-bg); color: var(--sf-text); padding: 0 10px; font-size: 13px; }
.sf-root input::placeholder { color: var(--sf-muted); opacity: 1; }
.sf-field .sf-hint { font-size: 12px; color: var(--sf-muted); }
.sf-more { border-top: 1px solid var(--sf-line); padding-top: 12px; }
.sf-more summary { cursor: pointer; color: var(--sf-body); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.sf-more-title { color: var(--sf-body); font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.sf-panel { display: flex; flex-direction: column; gap: 16px; }
.sf-panel-head { display: flex; justify-content: space-between; align-items: center; }
.sf-panel-head h3 { margin: 0; }

/* waiting for you */
.sf-section-title { font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--sf-brass); margin: 0; font-weight: 600; display: flex; align-items: center; gap: 8px; }
.sf-count { background: var(--sf-amber); color: var(--sf-ecto-fg); border-radius: 999px; min-width: 20px; height: 20px; padding: 0 6px; display: inline-grid; place-items: center; font-size: 11px; letter-spacing: 0; }
/* one call spans the row; two or more sit side by side */
.sf-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 12px; }
.sf-card { border: 1px solid var(--sf-brass-edge); border-radius: 14px; background: linear-gradient(180deg, var(--sf-raised), var(--sf-card)); padding: 16px 18px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 0 24px color-mix(in srgb, var(--sf-ecto) 5%, transparent); }
.sf-card-head { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; color: var(--sf-body); }
.sf-from { color: var(--sf-text); font-weight: 600; font-size: 15px; }
.sf-topic { color: var(--sf-brass); font-size: 12px; letter-spacing: 0.06em; }
.sf-timer { color: var(--sf-muted); font-size: 13px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sf-timer.soon { color: var(--sf-amber); font-weight: 600; }
.sf-question { margin: 0; color: var(--sf-text); font-family: "Special Elite", "Courier Prime", "Courier New", monospace; font-size: 17px; line-height: 1.45; max-width: 80ch; }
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
.sf-chip[aria-pressed="true"], .sf-chip[aria-pressed="true"]:hover { background: var(--sf-ecto); border-color: var(--sf-ecto); color: var(--sf-ecto-fg); box-shadow: 0 0 12px color-mix(in srgb, var(--sf-ecto) 35%, transparent); }
.sf-chip:disabled { cursor: default; opacity: 0.7; }
.sf-chip:focus-visible, .sf-root button:focus-visible, .sf-root input:focus-visible, .sf-root summary:focus-visible { outline: 2px solid var(--sf-ecto); outline-offset: 2px; }
.sf-hint-line { margin: 0; color: var(--sf-body); font-size: 13px; }

/* the empty state: a lit candle and how the familiar works */
.sf-empty {
  display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding: 26px 20px 22px;
  border: 1px solid var(--sf-brass-edge); border-radius: 14px;
  background: radial-gradient(420px 180px at 50% 0%, color-mix(in srgb, var(--sf-halo) 18%, transparent), transparent 75%), var(--sf-card);
}
.sf-candle { display: block; filter: drop-shadow(0 0 10px color-mix(in srgb, var(--sf-halo) 70%, transparent)); margin-bottom: 6px; }
.sf-candle .sf-flame { transform-origin: 11px 15px; animation: sf-flicker 2.4s ease-in-out infinite; }
.sf-empty-title { color: var(--sf-text); font-size: 17px; font-weight: 600; }
.sf-empty-sub { color: var(--sf-body); font-size: 13px; max-width: 420px; }
.sf-empty .sf-hint-line { margin-top: 4px; color: var(--sf-muted); }
.sf-how { width: 100%; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--sf-line); display: flex; flex-direction: column; gap: 10px; text-align: left; }
.sf-how-title { color: var(--sf-brass); font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; margin: 0; text-align: center; }
.sf-how ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.sf-how li { color: var(--sf-text); font-size: 13px; line-height: 1.45; padding: 10px 12px; border-radius: 10px; background: var(--sf-raised); border: 1px solid var(--sf-line); }

.sf-actions { display: flex; gap: 8px; justify-content: flex-end; align-items: center; flex-wrap: wrap; }
.sf-actions.start { justify-content: flex-start; }
.sf-note { color: var(--sf-muted); font-size: 13px; margin: 0; }
.sf-warn { color: var(--sf-amber); font-size: 13px; margin: 0; }

/* emergency: pull my plugs */
.sf-plugs { display: flex; align-items: center; justify-content: space-between; gap: 12px; border: 1px solid color-mix(in srgb, var(--sf-red) 55%, transparent); border-radius: 12px; padding: 10px 14px; background: color-mix(in srgb, var(--sf-red) 5%, transparent); }
.sf-plugs.pulled { background: color-mix(in srgb, var(--sf-red) 12%, transparent); border-color: var(--sf-red); }
.sf-plugs-title { color: var(--sf-red-text); font-weight: 700; font-size: 14px; }
.sf-switch { position: relative; width: 46px; height: 26px; border-radius: 999px; border: 1px solid var(--sf-red); background: var(--sf-switch-bg); cursor: pointer; flex: none; padding: 0; }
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
@keyframes sf-flicker { 0%, 100% { transform: scale(1) rotate(0deg); } 30% { transform: scale(1.04, 0.97) rotate(-1.5deg); } 60% { transform: scale(0.97, 1.03) rotate(1deg); } }
@media (max-width: 720px) {
  .sf-form, .sf-how ol { grid-template-columns: 1fr; }
  .sf-cards { grid-template-columns: minmax(0, 1fr); }
  .sf-body { padding: 14px 14px 24px; }
  .sf-banner { flex-direction: column; align-items: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .sf-root *, .sf-root *::before, .sf-root *::after { animation: none !important; transition: none !important; }
}
`
