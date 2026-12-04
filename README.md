# Séance Familiar

A Kiro Crew app that answers for you on the [Séance Proxy](https://github.com/EmoBanana/seance-proxy) switchboard.

Built spec-first with Kiro. The app started in [seance-proxy](https://github.com/EmoBanana/seance-proxy/tree/main/seance-familiar) and has moved on here since.

When a colleague tags `@wenn` in Slack, Séance Proxy queues the call for your familiar. The familiar's backend, running on your Mac, reads your notes folder and asks a local Gemma model (through Ollama) for exactly one of the call's allowed answers. On "ask first" lines, each waiting call shows on the Familiar page as a card that says **Your familiar suggests** X. You press **Send X** or **Don't answer**. Then one value goes back, or nothing does.

![The Familiar page with two waiting calls: one with a suggested answer, one where the local model didn't answer](docs/familiar-page.png)

*Rendered with the local harness in `ui/harness/` (`npm --prefix ui run harness:build`, `?state=call`, dark theme, 1440 by 900). The harness mocks the Crew SDK and the backend. Inside Crew the SDK's own components draw the cards and buttons.*

With no calls waiting, the page says "Quiet for now." and shows how the familiar works. It follows Crew's light or dark theme.

![The Familiar page with no calls waiting, in the light theme](docs/familiar-empty.png)

## The privacy promise

Your notes are read only by a model running on your own Mac. The only thing that crosses the wire is one allowed answer per call.

- Note text goes to Ollama on `ollamaHost` (by default `127.0.0.1`) and nowhere else. It is never logged, never sent to Séance Proxy and never returned by any backend route.
- The model's reply is forced into a JSON schema whose answer is an enum of the allowed answers, and the backend checks it again: anything other than exactly one allowed answer is not sent.
- `logs/summons-log.jsonl` holds who called, the topic, the first 60 characters of the question, the answer sent and the decision. No note content.
- The nightly `familiar` agent (a Crew schedule, which uses Kiro credits) reads only that log. It never sees your notes.

## Install

You need Kiro Crew 0.14.0 or later, Python 3.12 and [Ollama](https://ollama.com) with a Gemma model pulled. On a 16 GB Mac use `gemma4:12b`. `gemma4:26b`, the app's default, needs much more memory.

```bash
ollama pull gemma4:12b
kirocrew app install https://github.com/EmoBanana/seance-familiar --ref main
```

If `kirocrew` is not on your PATH, use the copy bundled with the Crew app:

```bash
/Applications/KiroCrew.app/Contents/Resources/backend-dist/kirocrew-backend-arm64/bin/kirocrew app install https://github.com/EmoBanana/seance-familiar --ref main
```

Then enable the app in Crew's dashboard: **Apps**, **Library**, **Enable**.

Crew installs the backend's dependencies from requirements.txt (pip install --target into the app's own folder) the first time it starts the backend. It then starts `backend/server.py` on the port it assigns in `PORT` and serves the committed `ui/dist/index.mjs` as the **Séance Familiar** page.

On first start the page shows **Set up your familiar** with three steps: the Séance Proxy URL and your jack, your familiar token, and the model with its Ollama address. Set the model to `gemma4:12b` there if that is the one you pulled, and press **Test model**. Answers run with thinking off, so a draft is one short reply.

## Update

Pull the app's checkout, update the app, then turn it off and on in Crew's dashboard so the backend restarts:

```bash
git -C ~/.kiro/crew/app-git-checkouts/seance-familiar-* pull
kirocrew app update seance-familiar
```

Use the bundled `kirocrew` path from Install if `kirocrew` is not on your PATH.

## Settings

Open them with the **Settings** button at the end of the status line. The panel opens at the bottom of the page. It holds the three setup steps with **Test model**, the notes folder and poll interval under **More settings**, and **Emergency: pull my plugs**. Settings are saved to the Crew app config. Environment variables are the fallback.

| Setting | Env fallback | Default | |
|---|---|---|---|
| `exchangeUrl` | `FAMILIAR_EXCHANGE_URL` | `http://localhost:3000` | Séance Proxy's address |
| `jack` | `FAMILIAR_JACK` | `@wenn` | Your personal jack |
| `familiarToken` | `FAMILIAR_TOKEN` | (none) | **Must equal `FAMILIAR_TOKEN_WENN` in Séance Proxy's `.env`.** Write-only: the page never shows it again |
| `notesDir` | `FAMILIAR_NOTES_DIR` | the app data folder's `notes/` | Seeded with the sample notes in `notes/` on first start. Point it at your own folder of `.md` and `.txt` files |
| `ollamaHost` | `OLLAMA_HOST` | `http://127.0.0.1:11434` | |
| `ollamaModel` | `FAMILIAR_OLLAMA_MODEL` | `gemma4:26b` | Falls back to `gemma4:12b` when the model is missing or takes over 30 seconds. Use `gemma4:12b` on a 16 GB Mac |
| `pollSeconds` | `FAMILIAR_POLL_SECONDS` | `2` | 1 to 60 |

**Test model** saves any unsaved changes, then sends one tiny schema-forced question to Ollama and shows the answer and how long it took.

## How it connects to Séance Proxy

All requests carry `Authorization: Bearer {familiarToken}`.

1. Every `pollSeconds` the backend sends `POST /api/familiar/heartbeat` (Séance Proxy shows the familiar online for 60 seconds), then `GET /api/familiar/calls?jack=@wenn`.
2. Each new call is handled once. The backend picks the best note sections (by keyword overlap with the question and topic, at most 4,000 characters) and asks the local model.
3. A line that doesn't ask first is answered at once with `POST /api/familiar/answer {callId, value}`. An ask-first call waits as a card with a countdown to when it expires. The card says **Your familiar suggests** with the draft and its confidence, then **Or switch to** with the other allowed answers. The button reads **Send** and the answer you have picked. **Don't answer** sends nothing. If Ollama is unreachable or gives no valid answer, the card says **The local model didn't answer. Pick one:** and you choose by hand.
4. **Pull my plugs** (in Settings, with a confirm step) calls `POST /api/familiar/pull-plugs`, which closes every line into your jack, and stops polling and sending until you press **Resume**.

Séance Proxy has already applied sealed subjects, your consent to each line, repeats and the probe detector before a call reaches the familiar.

## Troubleshooting

### Familiar backend not running

The status line says "The familiar backend is not running." If the backend's log in Crew shows `ModuleNotFoundError: No module named 'fastapi'`, you have a version from before `requirements.txt` was added, and Crew did not install the backend's packages. Update to the latest version (see Update), which ships `requirements.txt`.

### Every call fails after a fresh install

If every call fails after a fresh install and the backend's log in Crew shows `TypeError: get_logger() takes 1 positional argument but 3 positional arguments (and 1 keyword-only argument) were given`, the backend was installed with opentelemetry-api 1.46.0. Update to the latest version (see Update). If the error stays, remove the app in Crew and install it again (see Install), so Crew installs the pinned packages.

### The local model didn't answer

A card says "The local model didn't answer. Pick one:" when Ollama could not be reached, the model failed or timed out after 30 seconds, or the reply was not an allowed answer.

- Check that Ollama is running (`ollama serve`) and that the model is pulled (`ollama list`).
- Try `gemma4:12b`, especially on a 16 GB Mac.
- Press **Test model** in Settings. It says what went wrong, for example that Ollama isn't answering at your Ollama address, or it asks whether the model is pulled.

You can still pick an answer by hand on the card.

### The first answer is slow

After Ollama has been idle it unloads the model, so the next answer waits while the model loads. Later answers are faster. Press **Test model** to load the model before you expect calls.

## Q&A

**Why is the answer one word?**
Each line allows a fixed set of answers, such as `ON_TRACK`, `AT_RISK` or `LATE`. The model can only pick one of them, and the backend checks it again. You and the caller both know exactly what can leave.

**What leaves my Mac?**
One allowed answer per call, sent as `{callId, value}`. The familiar also sends its heartbeat and asks for calls, which carry your token and jack but no notes. The notes stay with Ollama on your machine, at `ollamaHost`.

**What if I don't answer?**
Each call has an expiry time from Séance Proxy, shown as a countdown on its card. When it passes, the familiar marks the call expired, sends nothing and logs it. The call moves to Recent calls as **EXPIRED**. If you press Send after Séance Proxy has stopped waiting, nothing is sent and the call shows as **GONE**. **Don't answer** also sends nothing: the call shows as **NOT ANSWERED**.

**Can it answer without asking me?**
Only on lines that don't ask first. Those are answered at once with the model's draft. When the model is unsure and the line allows `NEEDS_REVIEW`, the draft is `NEEDS_REVIEW`. If the model gives no answer, the call waits on the page for you as usual. Every other line asks first.

**What does Pull my plugs do?**
It stops the familiar first, so nothing else is sent, then asks Séance Proxy to close every line into your jack. The familiar stops polling and sending, and a banner says your plugs are pulled. **Resume** starts polling again. It doesn't call Séance Proxy, so it does not reopen the closed lines.

**Where do I get the familiar token?**
From Séance Proxy's `.env`. It must equal `FAMILIAR_TOKEN_WENN` there (the name follows your jack). Paste it in setup step 2 or in Settings. The page never shows it again.

## Develop

```bash
python3.12 -m pip install ".[test]"
python -m pytest -q backend          # backend tests (Séance Proxy and Ollama mocked with respx)
npm --prefix ui ci
npm --prefix ui run build            # ui/dist/index.mjs, committed
npm --prefix ui run harness          # the page with the SDK mocked, at http://localhost:5174
npm --prefix ui run harness:build    # the harness as static files in ui/harness-dist/, not committed
FAMILIAR_DATA_DIR=./data python backend/server.py   # backend on :8787 (PORT overrides)
```

The harness takes `?state=setup`, `call`, `empty` or `pulled` (default `call`) and `&theme=light` or `dark` (default `dark`).

### Live run against Séance Proxy

`backend/tests/test_live_exchange.py` drives the real backend against a running exchange; only Ollama is mocked. It is skipped unless `SEANCE_LIVE_URL` is set. From a Séance Proxy checkout:

```bash
npm ci && npm run build
MODE=local LLM_PROVIDER=rules DB_PATH=$(mktemp -d)/seance.db FAMILIAR_TOKEN_WENN=live-test-token npm start &
SEANCE_LIVE_URL=http://localhost:3000 SEANCE_LIVE_TOKEN=live-test-token python -m pytest -q backend/tests/test_live_exchange.py
```

It checks the following:
- An ask-first call from Ana waits as `PENDING` with a draft.
- Approving it sends exactly one value, and the exchange then reports it `DELIVERED` with that value.
- A call from Ben on a line that doesn't ask first is answered at once.

It opens Ben's line through the exchange's own API if it is missing.

Every backend route except `/health` requires the Crew gateway's HMAC signature (`X-KiroCrew-Proxy`) and returns 401 otherwise. Routes answer both at `/<route>` and `/api/<route>`, the path the gateway forwards. The spec is in `.kiro/specs/familiar/`.

## License

MIT
