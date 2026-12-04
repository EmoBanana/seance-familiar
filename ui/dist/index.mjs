import { useAppApi, useNavBadge, useNotify, useTheme } from "@kirocrew/app-sdk";
import { Badge, Btn, Card, CardTitle, Input } from "@kirocrew/app-sdk/ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/api.ts
/** The gateway reverse-proxies this prefix to the app's backend (forwarded as /api/<route>). */
var BACKEND = "/apps/seance-familiar/api";
function backend(api) {
	return {
		status: () => api.get(`${BACKEND}/status`),
		calls: () => api.get(`${BACKEND}/calls`),
		approve: (id, value) => api.post(`${BACKEND}/calls/${encodeURIComponent(id)}/approve`, { value }),
		deny: (id) => api.post(`${BACKEND}/calls/${encodeURIComponent(id)}/deny`, {}),
		pullPlugs: () => api.post(`${BACKEND}/pull-plugs`, {}),
		resume: () => api.post(`${BACKEND}/resume`, {}),
		config: () => api.get(`${BACKEND}/config`),
		saveConfig: (update) => api.put(`${BACKEND}/config`, update),
		testModel: () => api.post(`${BACKEND}/test-model`, {})
	};
}
/** A short, plain sentence for a failed request. */
function describeError(err) {
	const e = err;
	if (e?.name === "AppApiPermissionError" || /not permitted to access/.test(e?.message ?? "")) return `Crew blocked this page from reaching its backend. Add "${BACKEND}" to permissions.api in app.json.`;
	if (typeof e?.body === "string") try {
		const parsed = JSON.parse(e.body);
		if (parsed.message) return parsed.message;
	} catch {}
	if (e?.status === 502 || e?.status === 503) return "The familiar backend is not running.";
	return e?.message || "Something went wrong.";
}
// src/style.ts
var CSS = `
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
`;
// src/App.tsx
var POLL_MS = 2e3;
function clock(ms) {
	if (!ms) return "";
	return new Date(ms).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	});
}
/** "2:41", or "1 h 5 min" for long waits. */
function countdown(ms) {
	const s = Math.max(0, Math.ceil(ms / 1e3));
	if (s >= 3600) return `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`;
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/** "@wenn" → "FAMILIAR_TOKEN_WENN", the variable in Séance Proxy's .env. */
function tokenVar(jack) {
	return `FAMILIAR_TOKEN_${jack.replace(/^@/, "").replace(/[^A-Za-z0-9]/g, "_").toUpperCase() || "WENN"}`;
}
/** "@wenn" → "@Wenn", for the example question. */
function proper(jack) {
	const name = jack.replace(/^@/, "");
	return `@${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}
function Tick() {
	return /* @__PURE__ */ jsx("svg", {
		width: "14",
		height: "14",
		viewBox: "0 0 14 14",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", {
			d: "M3 7.4 L5.8 10 L11 4.2",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})
	});
}
function Candle() {
	return /* @__PURE__ */ jsxs("svg", {
		className: "sf-candle",
		width: "44",
		height: "68",
		viewBox: "0 0 22 34",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("radialGradient", {
				id: "sf-candle-halo",
				children: [
					/* @__PURE__ */ jsx("stop", {
						offset: "0%",
						stopColor: "#ffe08a",
						stopOpacity: "0.9"
					}),
					/* @__PURE__ */ jsx("stop", {
						offset: "55%",
						stopColor: "#ffb547",
						stopOpacity: "0.35"
					}),
					/* @__PURE__ */ jsx("stop", {
						offset: "100%",
						stopColor: "#ffb547",
						stopOpacity: "0"
					})
				]
			}) }),
			/* @__PURE__ */ jsx("ellipse", {
				cx: "11",
				cy: "9",
				rx: "11",
				ry: "10",
				fill: "url(#sf-candle-halo)"
			}),
			/* @__PURE__ */ jsxs("g", {
				className: "sf-flame",
				children: [/* @__PURE__ */ jsx("path", {
					d: "M11 1 C14 6 16 9 14.5 12.5 C13.6 14.6 12.4 15.5 11 15.5 C9.6 15.5 8.4 14.6 7.5 12.5 C6 9 8 6 11 1 Z",
					fill: "#ff9f1c"
				}), /* @__PURE__ */ jsx("path", {
					d: "M11 5 C12.8 8.5 13.4 10.4 12.5 12.5 C12 13.5 11.5 13.9 11 13.9 C10.5 13.9 10 13.5 9.5 12.5 C8.6 10.4 9.2 8.5 11 5 Z",
					fill: "#ffe08a"
				})]
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "10.4",
				y: "14.5",
				width: "1.2",
				height: "3",
				fill: "var(--sf-wick)"
			}),
			/* @__PURE__ */ jsx("rect", {
				x: "6",
				y: "17",
				width: "10",
				height: "16",
				rx: "2",
				fill: "var(--sf-wax)",
				stroke: "var(--sf-wax-edge)",
				strokeWidth: "0.6"
			})
		]
	});
}
function Dot({ tone }) {
	return /* @__PURE__ */ jsx("span", {
		className: `sf-dot ${tone}`,
		"aria-hidden": "true"
	});
}
/** Read the backend's last poll error. The backend's wording is the contract (backend/exchange.py, familiar.py). */
function proxyProblem(status) {
	const err = status.lastError ?? "";
	if (!status.tokenSet || /Add your familiar token/.test(err)) return "no-token";
	if (/refused the familiar token/.test(err)) return "token-refused";
	if (/could not be reached|answered \d+|not JSON/.test(err)) return "proxy";
	if (err) return "other";
	return "none";
}
function proxyMessage(status) {
	const code = (status.lastError ?? "").match(/answered (\d+)/)?.[1];
	if (code) return `Séance Proxy at ${status.exchangeUrl} answered with error ${code}. Check the URL and that Séance Proxy started cleanly.`;
	return `Séance Proxy isn't answering at ${status.exchangeUrl}. Is npm run dev:all running?`;
}
function tokenRefusedMessage(jack) {
	return `Séance Proxy didn't accept this token. Copy ${tokenVar(jack)} from Séance Proxy's .env again and save.`;
}
function ollamaMessage(host) {
	return `Ollama isn't answering at ${host}. Is Ollama running? Start it with ollama serve.`;
}
function testMessage(test, status, model) {
	const host = status?.ollamaHost ?? "the Ollama address";
	if (test.ok) {
		const fellBack = test.model && test.model !== model ? ` (${model} wasn't available, so the fallback answered)` : "";
		return `${test.model} answered ${test.answer} in ${(test.ms / 1e3).toFixed(1)} s${fellBack}.`;
	}
	const name = test.model ?? model;
	if (test.reason === "ollama_unreachable") return ollamaMessage(host);
	if (test.reason === "invalid_reply") return `${name} answered, but not with an allowed answer. Test again, or try another model.`;
	if (test.reason === "model_failed") return `${name} didn't answer. Is it pulled? Run ollama pull ${name}, then test again.`;
	return test.reason ?? "The test failed.";
}
function isReady(status) {
	return !!status && status.tokenSet && status.connected && status.ollamaReachable;
}
/** The one line under the title: all is well, or the most important problem and its fix. */
function headline(status, error) {
	if (error) return {
		tone: "off",
		text: error
	};
	if (!status) return {
		tone: "wait",
		text: "Waking the familiar..."
	};
	if (status.paused) return {
		tone: "off",
		text: `Plugs pulled. Every line into ${status.jack} is closed until you press Resume.`
	};
	switch (proxyProblem(status)) {
		case "no-token": return {
			tone: "off",
			text: `No familiar token yet. Paste ${tokenVar(status.jack)} from Séance Proxy's .env in step 2.`
		};
		case "proxy": return {
			tone: "off",
			text: proxyMessage(status)
		};
		case "token-refused": return {
			tone: "off",
			text: tokenRefusedMessage(status.jack)
		};
		case "other": return {
			tone: "off",
			text: `${status.lastError} Trying again every few seconds.`
		};
	}
	if (!status.connected) return {
		tone: "wait",
		text: `Connecting to Séance Proxy at ${status.exchangeUrl}...`
	};
	if (!status.ollamaReachable) return {
		tone: "off",
		text: ollamaMessage(status.ollamaHost)
	};
	return {
		tone: "ok",
		text: `Listening for ${status.jack} · Séance Proxy connected`
	};
}
function CallCard({ call, now, busy, onSend, onSkip }) {
	const [choice, setChoice] = useState(call.draft);
	useEffect(() => setChoice((c) => c ?? call.draft), [call.draft]);
	const thinking = call.status === "THINKING";
	const sending = call.status === "SENDING" || busy;
	const left = call.expiresAt ? call.expiresAt - now : null;
	const others = call.allowedAnswers.filter((a) => a !== call.draft);
	const chip = (a, big = false) => /* @__PURE__ */ jsx("button", {
		type: "button",
		className: `sf-chip ${big ? "big" : ""}`,
		"aria-pressed": choice === a,
		disabled: sending,
		onClick: () => setChoice(a),
		"data-testid": a === call.draft ? "draft-chip" : void 0,
		children: a
	}, a);
	return /* @__PURE__ */ jsxs(Card, {
		className: "sf-card",
		"data-testid": "pending-call",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "sf-card-head",
				children: [/* @__PURE__ */ jsxs("span", { children: [
					/* @__PURE__ */ jsx("span", {
						className: "sf-from",
						children: call.caller || "Someone"
					}),
					" is asking ",
					/* @__PURE__ */ jsxs("span", {
						className: "sf-topic",
						children: ["· ", call.topic]
					})
				] }), left !== null && /* @__PURE__ */ jsx("span", {
					className: `sf-timer ${left < 3e4 ? "soon" : ""}`,
					"data-testid": "countdown",
					children: left > 0 ? `Expires in ${countdown(left)}` : "Expiring now"
				})]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "sf-question",
				children: [
					"“",
					call.question,
					"”"
				]
			}),
			thinking ? /* @__PURE__ */ jsx("p", {
				className: "sf-note",
				children: "Your familiar is reading your notes..."
			}) : call.draft ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
				className: "sf-label",
				children: "Your familiar suggests"
			}), /* @__PURE__ */ jsxs("div", {
				className: "sf-suggest",
				children: [chip(call.draft, true), call.confidence && /* @__PURE__ */ jsxs("span", {
					className: "sf-confidence",
					children: [call.confidence, " confidence"]
				})]
			})] }), others.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "sf-switch-to",
				children: [/* @__PURE__ */ jsx("span", {
					className: "sf-note",
					children: "Or switch to"
				}), /* @__PURE__ */ jsx("div", {
					className: "sf-chips",
					role: "group",
					"aria-label": "Other allowed answers",
					children: others.map((a) => chip(a))
				})]
			})] }) : /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
				className: "sf-label",
				children: "The local model didn't answer. Pick one:"
			}), /* @__PURE__ */ jsx("div", {
				className: "sf-chips",
				role: "group",
				"aria-label": "Allowed answers",
				children: call.allowedAnswers.map((a) => chip(a))
			})] }),
			call.reason === "paused" && /* @__PURE__ */ jsx("p", {
				className: "sf-note",
				children: "Held while your plugs are pulled."
			}),
			call.reason === "send_failed" && /* @__PURE__ */ jsx("p", {
				className: "sf-warn",
				children: "Sending failed. Try again."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "sf-actions start",
				children: [/* @__PURE__ */ jsx(Btn, {
					primary: true,
					busy: sending,
					disabled: thinking || sending || !choice,
					onClick: () => choice && onSend(choice),
					children: choice ? `Send ${choice}` : "Pick an answer"
				}), /* @__PURE__ */ jsx(Btn, {
					onClick: onSkip,
					disabled: sending,
					children: "Don't answer"
				})]
			})
		]
	});
}
function decisionBadge(call) {
	if (call.status === "SENT") return /* @__PURE__ */ jsx(Badge, {
		variant: "ok",
		children: call.decision ?? "SENT"
	});
	if (call.status === "DENIED") return /* @__PURE__ */ jsx(Badge, {
		variant: "muted",
		children: "NOT ANSWERED"
	});
	return /* @__PURE__ */ jsx(Badge, {
		variant: "warn",
		children: call.decision === "NOT_QUEUED" ? "GONE" : "EXPIRED"
	});
}
function Recent({ calls }) {
	return /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
		className: "sf-section-title",
		children: "Recent calls"
	}), calls.length === 0 ? /* @__PURE__ */ jsx("p", {
		className: "sf-note",
		"data-testid": "recent-empty",
		children: "No calls yet."
	}) : /* @__PURE__ */ jsx("ul", {
		className: "sf-recent",
		"data-testid": "recent",
		children: calls.map((c) => /* @__PURE__ */ jsxs("li", { children: [
			/* @__PURE__ */ jsx("span", {
				className: "sf-meta",
				children: clock(c.handledAt)
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "sf-who",
				title: c.question,
				children: [
					c.caller,
					" · ",
					/* @__PURE__ */ jsx("span", {
						className: "sf-topic",
						children: c.topic
					})
				]
			}),
			/* @__PURE__ */ jsx("span", {
				className: "sf-value",
				children: c.value ?? "—"
			}),
			decisionBadge(c)
		] }, c.callId))
	})] });
}
function Quiet({ jack }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "sf-empty",
		"data-testid": "empty-state",
		children: [
			/* @__PURE__ */ jsx(Candle, {}),
			/* @__PURE__ */ jsx("div", {
				className: "sf-empty-title",
				children: "Quiet for now."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "sf-empty-sub",
				children: [
					"When someone tags ",
					jack,
					", their question appears here for you to approve."
				]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "sf-hint-line",
				children: [
					"Ask “",
					proper(jack),
					" is the Client X release on track?” as Ana to try it."
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "sf-how",
				"data-testid": "how-it-works",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "sf-how-title",
					children: "How your familiar works"
				}), /* @__PURE__ */ jsxs("ol", { children: [
					/* @__PURE__ */ jsxs("li", { children: [
						"1 · Someone tags ",
						jack,
						" in Slack."
					] }),
					/* @__PURE__ */ jsx("li", { children: "2 · Your familiar drafts one allowed answer from your notes, on this Mac." }),
					/* @__PURE__ */ jsx("li", { children: "3 · You press Send. Only that answer crosses." })
				] })]
			})
		]
	});
}
function Plugs({ status, api, onChange }) {
	const [confirming, setConfirming] = useState(false);
	const [busy, setBusy] = useState(false);
	const paused = !!status?.paused;
	const jack = status?.jack ?? "@wenn";
	const pull = async () => {
		setBusy(true);
		try {
			const res = await api.pullPlugs();
			onChange(`Plugs pulled. ${res.closed.length} line${res.closed.length === 1 ? "" : "s"} closed.`);
		} catch (err) {
			onChange(describeError(err), true);
		} finally {
			setBusy(false);
			setConfirming(false);
		}
	};
	const resume = async () => {
		setBusy(true);
		try {
			await api.resume();
			onChange("Listening again.");
		} catch (err) {
			onChange(describeError(err), true);
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: `sf-plugs ${paused ? "pulled" : ""}`,
		"data-testid": "plugs",
		children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
			className: "sf-plugs-title",
			id: "sf-plugs-label",
			children: "Emergency: pull my plugs"
		}), /* @__PURE__ */ jsx("div", {
			className: "sf-note",
			children: paused ? "Every line into your jack is closed. Nothing is answered until you resume." : confirming ? `Close every line into ${jack} and stop answering?` : `Closes every line into ${jack} at once.`
		})] }), /* @__PURE__ */ jsxs("div", {
			className: "sf-actions",
			children: [confirming && !paused ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Btn, {
				onClick: () => setConfirming(false),
				disabled: busy,
				children: "Cancel"
			}), /* @__PURE__ */ jsx(Btn, {
				danger: true,
				busy,
				onClick: pull,
				children: "Pull my plugs"
			})] }) : paused ? /* @__PURE__ */ jsx(Btn, {
				primary: true,
				busy,
				onClick: resume,
				children: "Resume"
			}) : null, /* @__PURE__ */ jsx("button", {
				type: "button",
				role: "switch",
				className: "sf-switch",
				"aria-checked": paused,
				"aria-labelledby": "sf-plugs-label",
				disabled: busy || !status,
				onClick: () => paused ? resume() : setConfirming(true)
			})]
		})]
	});
}
function PulledBanner({ status, api, onChange }) {
	const [busy, setBusy] = useState(false);
	const resume = async () => {
		setBusy(true);
		try {
			await api.resume();
			onChange("Listening again.");
		} catch (err) {
			onChange(describeError(err), true);
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "sf-banner",
		role: "alert",
		"data-testid": "pulled-banner",
		children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
			className: "sf-banner-title",
			children: "Your plugs are pulled"
		}), /* @__PURE__ */ jsxs("div", { children: [
			"Every line into ",
			status.jack,
			" is closed. Nothing is answered until you resume."
		] })] }), /* @__PURE__ */ jsx(Btn, {
			primary: true,
			busy,
			onClick: resume,
			children: "Resume"
		})]
	});
}
var LABELS = {
	exchangeUrl: {
		label: "Séance Proxy URL",
		placeholder: "http://localhost:3000"
	},
	jack: {
		label: "Your jack",
		placeholder: "@wenn"
	},
	ollamaModel: {
		label: "Model",
		placeholder: "gemma4:12b"
	},
	ollamaHost: {
		label: "Ollama address",
		placeholder: "http://127.0.0.1:11434"
	},
	notesDir: {
		label: "Notes folder",
		hint: "Read only by the local model on this Mac. Nothing in it leaves this Mac."
	},
	pollSeconds: {
		label: "Check for calls every (seconds)",
		type: "number",
		placeholder: "2"
	}
};
var STEP_FIELDS = [
	"exchangeUrl",
	"jack",
	"ollamaModel",
	"ollamaHost"
];
var MORE_FIELDS = ["notesDir", "pollSeconds"];
function Step({ n, title, state, message, children }) {
	return /* @__PURE__ */ jsxs("li", {
		className: `sf-step ${state}`,
		"data-testid": `step-${n}`,
		"data-state": state,
		children: [/* @__PURE__ */ jsx("span", {
			className: "sf-step-mark",
			"aria-label": state === "done" ? "Done" : state === "fail" ? "Needs attention" : `Step ${n}`,
			children: state === "done" ? /* @__PURE__ */ jsx(Tick, {}) : state === "fail" ? "!" : n
		}), /* @__PURE__ */ jsxs("div", {
			className: "sf-step-body",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "sf-step-title",
					children: title
				}),
				children,
				message && /* @__PURE__ */ jsx("p", {
					className: state === "fail" ? "sf-warn" : "sf-note",
					children: message
				})
			]
		})]
	});
}
function SettingsForm({ api, status, part, onSaved }) {
	const fields = useMemo(() => part === "setup" ? STEP_FIELDS : part === "more" ? MORE_FIELDS : [...STEP_FIELDS, ...MORE_FIELDS], [part]);
	const showSteps = part !== "more";
	const [saved, setSaved] = useState(null);
	const [form, setForm] = useState({});
	const [token, setToken] = useState("");
	const [message, setMessage] = useState(null);
	const [busy, setBusy] = useState(false);
	const [test, setTest] = useState(null);
	const [testing, setTesting] = useState(false);
	const fill = useCallback((cfg) => {
		setSaved(cfg);
		setForm(Object.fromEntries(fields.map((f) => [f, String(cfg[f] ?? "")])));
	}, [fields]);
	useEffect(() => {
		api.config().then(fill, (err) => setMessage({
			text: describeError(err),
			error: true
		}));
	}, [api, fill]);
	const changes = useMemo(() => {
		const out = {};
		if (!saved) return out;
		for (const f of fields) {
			const value = (form[f] ?? "").trim();
			if (value !== String(saved[f] ?? "")) out[f] = LABELS[f].type === "number" ? Number(value) : value;
		}
		if (showSteps && token.trim()) out.familiarToken = token.trim();
		return out;
	}, [
		fields,
		form,
		saved,
		showSteps,
		token
	]);
	const dirty = Object.keys(changes).length > 0;
	const changed = (...keys) => keys.some((k) => k in changes);
	const save = async () => {
		setBusy(true);
		setMessage(null);
		try {
			fill(await api.saveConfig(changes));
			setToken("");
			setMessage({ text: showSteps ? "Saved. Checking the connection..." : "Saved." });
			onSaved();
			return true;
		} catch (err) {
			setMessage({
				text: describeError(err),
				error: true
			});
			return false;
		} finally {
			setBusy(false);
		}
	};
	const runTest = async () => {
		if (dirty && !await save()) return;
		setTesting(true);
		setTest(null);
		try {
			setTest(await api.testModel());
		} catch (err) {
			setTest({
				ok: false,
				model: null,
				reason: describeError(err),
				ms: 0
			});
		} finally {
			setTesting(false);
			onSaved();
		}
	};
	const input = (f) => /* @__PURE__ */ jsxs("div", {
		className: "sf-field",
		children: [
			/* @__PURE__ */ jsx("label", {
				htmlFor: `sf-${part}-${f}`,
				children: LABELS[f].label
			}),
			/* @__PURE__ */ jsx(Input, {
				id: `sf-${part}-${f}`,
				type: LABELS[f].type ?? "text",
				value: form[f] ?? "",
				placeholder: LABELS[f].placeholder,
				onChange: (e) => setForm((prev) => ({
					...prev,
					[f]: e.target.value
				})),
				autoComplete: "off",
				spellCheck: false
			}),
			LABELS[f].hint && /* @__PURE__ */ jsx("span", {
				className: "sf-hint",
				children: LABELS[f].hint
			})
		]
	}, f);
	const jack = saved?.jack ?? status?.jack ?? "@wenn";
	const problem = status ? proxyProblem(status) : "none";
	const step1 = changed("exchangeUrl", "jack") ? ["todo", "Save to check."] : !status ? ["todo", null] : status.connected || problem === "token-refused" ? ["done", null] : problem === "proxy" ? ["fail", proxyMessage(status)] : problem === "no-token" ? ["todo", "Checked once your token is saved."] : ["todo", "Checking..."];
	const step2 = changed("familiarToken") ? ["todo", "Save to check."] : !status ? ["todo", null] : !status.tokenSet ? ["todo", null] : problem === "token-refused" ? ["fail", tokenRefusedMessage(jack)] : status.connected ? ["done", null] : problem === "proxy" ? ["todo", "Saved. Checked once Séance Proxy answers."] : ["todo", "Checking..."];
	const model = saved?.ollamaModel || status?.model || "gemma4:12b";
	const step3 = changed("ollamaModel", "ollamaHost") ? ["todo", "Save or test to check."] : test ? [test.ok ? "done" : "fail", testMessage(test, status, model)] : !status ? ["todo", null] : status.ollamaReachable ? ["done", "Ollama is answering. Test model checks that the model itself replies."] : ["fail", ollamaMessage(status.ollamaHost)];
	const more = /* @__PURE__ */ jsx("div", {
		className: "sf-form",
		children: MORE_FIELDS.map(input)
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "sf-settings",
		children: [
			showSteps && /* @__PURE__ */ jsxs("ol", {
				className: "sf-steps",
				children: [
					/* @__PURE__ */ jsx(Step, {
						n: 1,
						title: "Séance Proxy URL and your jack",
						state: step1[0],
						message: step1[1],
						children: /* @__PURE__ */ jsxs("div", {
							className: "sf-form",
							children: [input("exchangeUrl"), input("jack")]
						})
					}),
					/* @__PURE__ */ jsx(Step, {
						n: 2,
						title: "Paste your familiar token",
						state: step2[0],
						message: step2[1],
						children: /* @__PURE__ */ jsxs("div", {
							className: "sf-field",
							children: [
								/* @__PURE__ */ jsx("label", {
									htmlFor: `sf-${part}-token`,
									children: "Familiar token"
								}),
								/* @__PURE__ */ jsx(Input, {
									id: `sf-${part}-token`,
									type: "password",
									value: token,
									placeholder: saved?.tokenSet ? "Saved · paste a new one to replace it" : "Paste the token",
									onChange: (e) => setToken(e.target.value),
									autoComplete: "new-password"
								}),
								/* @__PURE__ */ jsxs("span", {
									className: "sf-hint",
									children: [
										"The ",
										tokenVar(jack),
										" value from Séance Proxy's .env. It is never shown again."
									]
								})
							]
						})
					}),
					/* @__PURE__ */ jsxs(Step, {
						n: 3,
						title: "The local model",
						state: step3[0],
						message: step3[1],
						children: [/* @__PURE__ */ jsxs("div", {
							className: "sf-form",
							children: [input("ollamaModel"), input("ollamaHost")]
						}), /* @__PURE__ */ jsx("div", {
							className: "sf-actions start",
							children: /* @__PURE__ */ jsx(Btn, {
								busy: testing,
								disabled: busy,
								onClick: runTest,
								"data-testid": "test-model",
								children: "Test model"
							})
						})]
					})
				]
			}),
			part === "all" && /* @__PURE__ */ jsxs("details", {
				className: "sf-more",
				children: [/* @__PURE__ */ jsx("summary", { children: "More settings" }), more]
			}),
			part === "more" && /* @__PURE__ */ jsxs("div", {
				className: "sf-more",
				children: [/* @__PURE__ */ jsx("div", {
					className: "sf-more-title",
					children: "More settings"
				}), more]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "sf-actions start",
				children: [/* @__PURE__ */ jsx(Btn, {
					primary: true,
					busy,
					disabled: !dirty || busy,
					onClick: () => void save(),
					children: "Save"
				}), message && /* @__PURE__ */ jsx("span", {
					className: message.error ? "sf-warn" : "sf-note",
					children: message.text
				})]
			})
		]
	});
}
function SeanceFamiliar() {
	const sdkApi = useAppApi();
	const theme = useTheme();
	const api = useMemo(() => backend(sdkApi), [sdkApi]);
	const notify = useNotify();
	const setBadge = useNavBadge();
	const [status, setStatus] = useState(null);
	const [pending, setPending] = useState([]);
	const [recent, setRecent] = useState([]);
	const [error, setError] = useState(null);
	const [busyIds, setBusyIds] = useState(/* @__PURE__ */ new Set());
	const [now, setNow] = useState(() => Date.now());
	const [settingsOpen, setSettingsOpen] = useState(false);
	const [setupDone, setSetupDone] = useState(false);
	const known = useRef(null);
	const inFlight = useRef(false);
	const panelRef = useRef(null);
	const refresh = useCallback(async () => {
		if (inFlight.current) return;
		inFlight.current = true;
		try {
			const [s, c] = await Promise.all([api.status(), api.calls()]);
			setStatus(s);
			setPending(c.pending);
			setRecent(c.recent);
			setError(null);
			const ids = new Set(c.pending.map((p) => p.callId));
			if (known.current) {
				for (const p of c.pending) if (!known.current.has(p.callId)) notify(`${p.caller || "Someone"} is calling ${s.jack} about ${p.topic}`, { type: "info" });
				for (const id of ids) known.current.add(id);
			} else known.current = ids;
		} catch (err) {
			setError(describeError(err));
		} finally {
			inFlight.current = false;
		}
	}, [api, notify]);
	useEffect(() => {
		refresh();
		const timer = setInterval(() => void refresh(), POLL_MS);
		return () => clearInterval(timer);
	}, [refresh]);
	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 1e3);
		return () => clearInterval(timer);
	}, []);
	const ready = isReady(status);
	const showSetup = !!status && (!status.tokenSet || !setupDone && !ready);
	const setupShown = useRef(false);
	useEffect(() => {
		if (showSetup) setupShown.current = true;
	}, [showSetup]);
	useEffect(() => {
		if (ready && !setupDone) {
			setSetupDone(true);
			if (setupShown.current) notify("Your familiar is connected.", { type: "success" });
		}
	}, [
		ready,
		setupDone,
		notify
	]);
	const waiting = pending.length;
	useEffect(() => setBadge(waiting), [waiting, setBadge]);
	useEffect(() => {
		if (settingsOpen) panelRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	}, [settingsOpen]);
	const act = async (id, run, done) => {
		setBusyIds((prev) => new Set(prev).add(id));
		try {
			await run();
			notify(done, { type: "success" });
		} catch (err) {
			notify(describeError(err), { type: "error" });
		} finally {
			setBusyIds((prev) => {
				const next = new Set(prev);
				next.delete(id);
				return next;
			});
			refresh();
		}
	};
	const onPlugs = (message, isError) => {
		notify(message, { type: isError ? "error" : "success" });
		refresh();
	};
	const jack = status?.jack ?? "@wenn";
	const line = headline(status, error);
	return /* @__PURE__ */ jsxs("div", {
		className: "sf-root",
		"data-sf-theme": theme.mode === "light" ? "light" : "dark",
		children: [/* @__PURE__ */ jsx("style", { children: CSS }), /* @__PURE__ */ jsxs("div", {
			className: "sf-body",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "sf-top",
					children: [/* @__PURE__ */ jsxs("div", {
						className: `sf-status ${line.tone}`,
						role: "status",
						"data-testid": "status-line",
						children: [/* @__PURE__ */ jsx(Dot, { tone: line.tone }), /* @__PURE__ */ jsx("span", { children: line.text })]
					}), /* @__PURE__ */ jsx(Btn, {
						onClick: () => setSettingsOpen((o) => !o),
						"aria-expanded": settingsOpen,
						"aria-controls": "sf-settings-panel",
						"data-testid": "settings-button",
						children: "Settings"
					})]
				}),
				status?.paused && /* @__PURE__ */ jsx(PulledBanner, {
					status,
					api,
					onChange: onPlugs
				}),
				showSetup && /* @__PURE__ */ jsxs(Card, {
					className: "sf-setup",
					"data-testid": "setup-card",
					children: [/* @__PURE__ */ jsx(CardTitle, { children: "Set up your familiar" }), /* @__PURE__ */ jsx(SettingsForm, {
						api,
						status,
						part: "setup",
						onSaved: () => void refresh()
					})]
				}),
				/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsxs("h2", {
					className: "sf-section-title",
					children: ["Waiting for you", waiting > 0 && /* @__PURE__ */ jsx("span", {
						className: "sf-count",
						children: waiting
					})]
				}), waiting === 0 ? /* @__PURE__ */ jsx(Quiet, { jack }) : /* @__PURE__ */ jsx("div", {
					className: "sf-cards",
					children: pending.map((call) => /* @__PURE__ */ jsx(CallCard, {
						call,
						now,
						busy: busyIds.has(call.callId),
						onSend: (value) => act(call.callId, () => api.approve(call.callId, value), `Sent ${value} to ${call.caller || "the caller"}.`),
						onSkip: () => act(call.callId, () => api.deny(call.callId), "Not answered. Nothing was sent.")
					}, call.callId))
				})] }),
				/* @__PURE__ */ jsx(Recent, { calls: recent }),
				settingsOpen && /* @__PURE__ */ jsx("div", {
					ref: panelRef,
					id: "sf-settings-panel",
					children: /* @__PURE__ */ jsxs(Card, {
						className: "sf-panel",
						"data-testid": "settings-panel",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "sf-panel-head",
								children: [/* @__PURE__ */ jsx(CardTitle, { children: "Settings" }), /* @__PURE__ */ jsx(Btn, {
									onClick: () => setSettingsOpen(false),
									children: "Close"
								})]
							}),
							/* @__PURE__ */ jsx(SettingsForm, {
								api,
								status,
								part: showSetup ? "more" : "all",
								onSaved: () => void refresh()
							}),
							/* @__PURE__ */ jsx(Plugs, {
								status,
								api,
								onChange: onPlugs
							})
						]
					})
				})
			]
		})]
	});
}
export { SeanceFamiliar as default };
