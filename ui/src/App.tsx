import { useAppApi, useNavBadge, useNotify, useTheme } from '@kirocrew/app-sdk'
import { Badge, Btn, Card, CardTitle, Input } from '@kirocrew/app-sdk/ui'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { backend, describeError, type Backend, type Call, type Settings, type SettingsUpdate, type Status, type TestModelResult } from './api'
import { CSS } from './style'

const POLL_MS = 2000

// ── small helpers ──

function clock(ms: number | null): string {
  if (!ms) return ''
  return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/** "2:41", or "1 h 5 min" for long waits. */
function countdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  if (s >= 3600) return `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** "@wenn" → "FAMILIAR_TOKEN_WENN", the variable in Séance Proxy's .env. */
function tokenVar(jack: string): string {
  return `FAMILIAR_TOKEN_${jack.replace(/^@/, '').replace(/[^A-Za-z0-9]/g, '_').toUpperCase() || 'WENN'}`
}

/** "@wenn" → "@Wenn", for the example question. */
function proper(jack: string): string {
  const name = jack.replace(/^@/, '')
  return `@${name.charAt(0).toUpperCase()}${name.slice(1)}`
}

type Tone = 'ok' | 'wait' | 'off'

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M3 7.4 L5.8 10 L11 4.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Candle() {
  return (
    <svg className="sf-candle" width="44" height="68" viewBox="0 0 22 34" aria-hidden="true">
      <defs>
        <radialGradient id="sf-candle-halo">
          <stop offset="0%" stopColor="#ffe08a" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#ffb547" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffb547" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="11" cy="9" rx="11" ry="10" fill="url(#sf-candle-halo)" />
      <g className="sf-flame">
        <path d="M11 1 C14 6 16 9 14.5 12.5 C13.6 14.6 12.4 15.5 11 15.5 C9.6 15.5 8.4 14.6 7.5 12.5 C6 9 8 6 11 1 Z" fill="#ff9f1c" />
        <path d="M11 5 C12.8 8.5 13.4 10.4 12.5 12.5 C12 13.5 11.5 13.9 11 13.9 C10.5 13.9 10 13.5 9.5 12.5 C8.6 10.4 9.2 8.5 11 5 Z" fill="#ffe08a" />
      </g>
      <rect x="10.4" y="14.5" width="1.2" height="3" fill="var(--sf-wick)" />
      <rect x="6" y="17" width="10" height="16" rx="2" fill="var(--sf-wax)" stroke="var(--sf-wax-edge)" strokeWidth="0.6" />
    </svg>
  )
}

function Dot({ tone }: { tone: Tone }) {
  return <span className={`sf-dot ${tone}`} aria-hidden="true" />
}

// ── what is wrong, in words ──

type ProblemKind = 'none' | 'no-token' | 'proxy' | 'token-refused' | 'other'

/** Read the backend's last poll error. The backend's wording is the contract (backend/exchange.py, familiar.py). */
function proxyProblem(status: Status): ProblemKind {
  const err = status.lastError ?? ''
  if (!status.tokenSet || /Add your familiar token/.test(err)) return 'no-token'
  if (/refused the familiar token/.test(err)) return 'token-refused'
  if (/could not be reached|answered \d+|not JSON/.test(err)) return 'proxy'
  if (err) return 'other'
  return 'none'
}

function proxyMessage(status: Status): string {
  const err = status.lastError ?? ''
  const code = err.match(/answered (\d+)/)?.[1]
  if (code) return `Séance Proxy at ${status.exchangeUrl} answered with error ${code}. Check the URL and that Séance Proxy started cleanly.`
  return `Séance Proxy isn't answering at ${status.exchangeUrl}. Is npm run dev:all running?`
}

function tokenRefusedMessage(jack: string): string {
  return `Séance Proxy didn't accept this token. Copy ${tokenVar(jack)} from Séance Proxy's .env again and save.`
}

function ollamaMessage(host: string): string {
  return `Ollama isn't answering at ${host}. Is Ollama running? Start it with ollama serve.`
}

function testMessage(test: TestModelResult, status: Status | null, model: string): string {
  const host = status?.ollamaHost ?? 'the Ollama address'
  if (test.ok) {
    const fellBack = test.model && test.model !== model ? ` (${model} wasn't available, so the fallback answered)` : ''
    return `${test.model} answered ${test.answer} in ${(test.ms / 1000).toFixed(1)} s${fellBack}.`
  }
  const name = test.model ?? model
  if (test.reason === 'ollama_unreachable') return ollamaMessage(host)
  if (test.reason === 'invalid_reply') return `${name} answered, but not with an allowed answer. Test again, or try another model.`
  if (test.reason === 'model_failed') return `${name} didn't answer. Is it pulled? Run ollama pull ${name}, then test again.`
  return test.reason ?? 'The test failed.'
}

function isReady(status: Status | null): boolean {
  return !!status && status.tokenSet && status.connected && status.ollamaReachable
}

/** The one line under the title: all is well, or the most important problem and its fix. */
function headline(status: Status | null, error: string | null): { tone: Tone; text: string } {
  if (error) return { tone: 'off', text: error }
  if (!status) return { tone: 'wait', text: 'Waking the familiar...' }
  if (status.paused) return { tone: 'off', text: `Plugs pulled. Every line into ${status.jack} is closed until you press Resume.` }
  switch (proxyProblem(status)) {
    case 'no-token':
      return { tone: 'off', text: `No familiar token yet. Paste ${tokenVar(status.jack)} from Séance Proxy's .env in step 2.` }
    case 'proxy':
      return { tone: 'off', text: proxyMessage(status) }
    case 'token-refused':
      return { tone: 'off', text: tokenRefusedMessage(status.jack) }
    case 'other':
      return { tone: 'off', text: `${status.lastError} Trying again every few seconds.` }
    case 'none':
      break
  }
  if (!status.connected) return { tone: 'wait', text: `Connecting to Séance Proxy at ${status.exchangeUrl}...` }
  if (!status.ollamaReachable) return { tone: 'off', text: ollamaMessage(status.ollamaHost) }
  return { tone: 'ok', text: `Listening for ${status.jack} · Séance Proxy connected` }
}

// ── the call card ──

function CallCard({ call, now, busy, onSend, onSkip }: { call: Call; now: number; busy: boolean; onSend: (value: string) => void; onSkip: () => void }) {
  const [choice, setChoice] = useState<string | null>(call.draft)
  useEffect(() => setChoice((c) => c ?? call.draft), [call.draft])
  const thinking = call.status === 'THINKING'
  const sending = call.status === 'SENDING' || busy
  const left = call.expiresAt ? call.expiresAt - now : null
  const others = call.allowedAnswers.filter((a) => a !== call.draft)

  const chip = (a: string, big = false) => (
    <button
      key={a}
      type="button"
      className={`sf-chip ${big ? 'big' : ''}`}
      aria-pressed={choice === a}
      disabled={sending}
      onClick={() => setChoice(a)}
      data-testid={a === call.draft ? 'draft-chip' : undefined}
    >
      {a}
    </button>
  )

  return (
    <Card className="sf-card" data-testid="pending-call">
      <div className="sf-card-head">
        <span>
          <span className="sf-from">{call.caller || 'Someone'}</span> is asking <span className="sf-topic">· {call.topic}</span>
        </span>
        {left !== null && (
          <span className={`sf-timer ${left < 30_000 ? 'soon' : ''}`} data-testid="countdown">
            {left > 0 ? `Expires in ${countdown(left)}` : 'Expiring now'}
          </span>
        )}
      </div>

      <p className="sf-question">“{call.question}”</p>

      {thinking ? (
        <p className="sf-note">Your familiar is reading your notes...</p>
      ) : call.draft ? (
        <>
          <div>
            <div className="sf-label">Your familiar suggests</div>
            <div className="sf-suggest">
              {chip(call.draft, true)}
              {call.confidence && <span className="sf-confidence">{call.confidence} confidence</span>}
            </div>
          </div>
          {others.length > 0 && (
            <div className="sf-switch-to">
              <span className="sf-note">Or switch to</span>
              <div className="sf-chips" role="group" aria-label="Other allowed answers">
                {others.map((a) => chip(a))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div>
          <div className="sf-label">The local model didn't answer. Pick one:</div>
          <div className="sf-chips" role="group" aria-label="Allowed answers">
            {call.allowedAnswers.map((a) => chip(a))}
          </div>
        </div>
      )}

      {call.reason === 'paused' && <p className="sf-note">Held while your plugs are pulled.</p>}
      {call.reason === 'send_failed' && <p className="sf-warn">Sending failed. Try again.</p>}

      <div className="sf-actions start">
        <Btn primary busy={sending} disabled={thinking || sending || !choice} onClick={() => choice && onSend(choice)}>
          {choice ? `Send ${choice}` : 'Pick an answer'}
        </Btn>
        <Btn onClick={onSkip} disabled={sending}>
          Don't answer
        </Btn>
      </div>
    </Card>
  )
}

// ── recent calls ──

function decisionBadge(call: Call) {
  if (call.status === 'SENT') return <Badge variant="ok">{call.decision ?? 'SENT'}</Badge>
  if (call.status === 'DENIED') return <Badge variant="muted">NOT ANSWERED</Badge>
  return <Badge variant="warn">{call.decision === 'NOT_QUEUED' ? 'GONE' : 'EXPIRED'}</Badge>
}

function Recent({ calls }: { calls: Call[] }) {
  return (
    <section>
      <h2 className="sf-section-title">Recent calls</h2>
      {calls.length === 0 ? (
        <p className="sf-note" data-testid="recent-empty">
          No calls yet.
        </p>
      ) : (
        <ul className="sf-recent" data-testid="recent">
          {calls.map((c) => (
            <li key={c.callId}>
              <span className="sf-meta">{clock(c.handledAt)}</span>
              <span className="sf-who" title={c.question}>
                {c.caller} · <span className="sf-topic">{c.topic}</span>
              </span>
              <span className="sf-value">{c.value ?? '—'}</span>
              {decisionBadge(c)}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// ── nothing waiting ──

function Quiet({ jack }: { jack: string }) {
  return (
    <div className="sf-empty" data-testid="empty-state">
      <Candle />
      <div className="sf-empty-title">Quiet for now.</div>
      <div className="sf-empty-sub">When someone tags {jack}, their question appears here for you to approve.</div>
      <p className="sf-hint-line">Ask “{proper(jack)} is the Client X release on track?” as Ana to try it.</p>
      <div className="sf-how" data-testid="how-it-works">
        <h3 className="sf-how-title">How your familiar works</h3>
        <ol>
          <li>1 · Someone tags {jack} in Slack.</li>
          <li>2 · Your familiar drafts one allowed answer from your notes, on this Mac.</li>
          <li>3 · You press Send. Only that answer crosses.</li>
        </ol>
      </div>
    </div>
  )
}

// ── pull my plugs ──

function Plugs({ status, api, onChange }: { status: Status | null; api: Backend; onChange: (message: string, error?: boolean) => void }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const paused = !!status?.paused
  const jack = status?.jack ?? '@wenn'

  const pull = async () => {
    setBusy(true)
    try {
      const res = await api.pullPlugs()
      onChange(`Plugs pulled. ${res.closed.length} line${res.closed.length === 1 ? '' : 's'} closed.`)
    } catch (err) {
      onChange(describeError(err), true)
    } finally {
      setBusy(false)
      setConfirming(false)
    }
  }
  const resume = async () => {
    setBusy(true)
    try {
      await api.resume()
      onChange('Listening again.')
    } catch (err) {
      onChange(describeError(err), true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`sf-plugs ${paused ? 'pulled' : ''}`} data-testid="plugs">
      <div>
        <div className="sf-plugs-title" id="sf-plugs-label">
          Emergency: pull my plugs
        </div>
        <div className="sf-note">
          {paused
            ? 'Every line into your jack is closed. Nothing is answered until you resume.'
            : confirming
              ? `Close every line into ${jack} and stop answering?`
              : `Closes every line into ${jack} at once.`}
        </div>
      </div>
      <div className="sf-actions">
        {confirming && !paused ? (
          <>
            <Btn onClick={() => setConfirming(false)} disabled={busy}>
              Cancel
            </Btn>
            <Btn danger busy={busy} onClick={pull}>
              Pull my plugs
            </Btn>
          </>
        ) : paused ? (
          <Btn primary busy={busy} onClick={resume}>
            Resume
          </Btn>
        ) : null}
        <button
          type="button"
          role="switch"
          className="sf-switch"
          aria-checked={paused}
          aria-labelledby="sf-plugs-label"
          disabled={busy || !status}
          onClick={() => (paused ? resume() : setConfirming(true))}
        />
      </div>
    </div>
  )
}

function PulledBanner({ status, api, onChange }: { status: Status; api: Backend; onChange: (message: string, error?: boolean) => void }) {
  const [busy, setBusy] = useState(false)
  const resume = async () => {
    setBusy(true)
    try {
      await api.resume()
      onChange('Listening again.')
    } catch (err) {
      onChange(describeError(err), true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="sf-banner" role="alert" data-testid="pulled-banner">
      <div>
        <div className="sf-banner-title">Your plugs are pulled</div>
        <div>Every line into {status.jack} is closed. Nothing is answered until you resume.</div>
      </div>
      <Btn primary busy={busy} onClick={resume}>
        Resume
      </Btn>
    </div>
  )
}

// ── settings: the setup steps and More settings ──

type Field = 'exchangeUrl' | 'jack' | 'ollamaModel' | 'ollamaHost' | 'notesDir' | 'pollSeconds'

const LABELS: Record<Field, { label: string; placeholder?: string; hint?: string; type?: string }> = {
  exchangeUrl: { label: 'Séance Proxy URL', placeholder: 'http://localhost:3000' },
  jack: { label: 'Your jack', placeholder: '@wenn' },
  ollamaModel: { label: 'Model', placeholder: 'gemma4:12b' },
  ollamaHost: { label: 'Ollama address', placeholder: 'http://127.0.0.1:11434' },
  notesDir: { label: 'Notes folder', hint: 'Read only by the local model on this Mac. Nothing in it leaves this Mac.' },
  pollSeconds: { label: 'Check for calls every (seconds)', type: 'number', placeholder: '2' },
}
const STEP_FIELDS: Field[] = ['exchangeUrl', 'jack', 'ollamaModel', 'ollamaHost']
const MORE_FIELDS: Field[] = ['notesDir', 'pollSeconds']

type StepState = 'done' | 'fail' | 'todo'

function Step({ n, title, state, message, children }: { n: number; title: string; state: StepState; message: string | null; children: ReactNode }) {
  return (
    <li className={`sf-step ${state}`} data-testid={`step-${n}`} data-state={state}>
      <span className="sf-step-mark" aria-label={state === 'done' ? 'Done' : state === 'fail' ? 'Needs attention' : `Step ${n}`}>
        {state === 'done' ? <Tick /> : state === 'fail' ? '!' : n}
      </span>
      <div className="sf-step-body">
        <div className="sf-step-title">{title}</div>
        {children}
        {message && <p className={state === 'fail' ? 'sf-warn' : 'sf-note'}>{message}</p>}
      </div>
    </li>
  )
}

function SettingsForm({ api, status, part, onSaved }: { api: Backend; status: Status | null; part: 'setup' | 'all' | 'more'; onSaved: () => void }) {
  const fields = useMemo(() => (part === 'setup' ? STEP_FIELDS : part === 'more' ? MORE_FIELDS : [...STEP_FIELDS, ...MORE_FIELDS]), [part])
  const showSteps = part !== 'more'
  const [saved, setSaved] = useState<Settings | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [token, setToken] = useState('')
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [test, setTest] = useState<TestModelResult | null>(null)
  const [testing, setTesting] = useState(false)

  const fill = useCallback((cfg: Settings) => {
    setSaved(cfg)
    setForm(Object.fromEntries(fields.map((f) => [f, String(cfg[f] ?? '')])))
  }, [fields])

  useEffect(() => {
    api.config().then(fill, (err: unknown) => setMessage({ text: describeError(err), error: true }))
  }, [api, fill])

  const changes = useMemo(() => {
    const out: SettingsUpdate = {}
    if (!saved) return out
    for (const f of fields) {
      const value = (form[f] ?? '').trim()
      if (value !== String(saved[f] ?? '')) (out as Record<string, unknown>)[f] = LABELS[f].type === 'number' ? Number(value) : value
    }
    if (showSteps && token.trim()) out.familiarToken = token.trim()
    return out
  }, [fields, form, saved, showSteps, token])
  const dirty = Object.keys(changes).length > 0
  const changed = (...keys: (keyof SettingsUpdate)[]) => keys.some((k) => k in changes)

  const save = async (): Promise<boolean> => {
    setBusy(true)
    setMessage(null)
    try {
      fill(await api.saveConfig(changes))
      setToken('')
      setMessage({ text: showSteps ? 'Saved. Checking the connection...' : 'Saved.' })
      onSaved()
      return true
    } catch (err) {
      setMessage({ text: describeError(err), error: true })
      return false
    } finally {
      setBusy(false)
    }
  }

  // Test what is on screen: save first when there are unsaved changes.
  const runTest = async () => {
    if (dirty && !(await save())) return
    setTesting(true)
    setTest(null)
    try {
      setTest(await api.testModel())
    } catch (err) {
      setTest({ ok: false, model: null, reason: describeError(err), ms: 0 })
    } finally {
      setTesting(false)
      onSaved()
    }
  }

  const input = (f: Field) => (
    <div key={f} className="sf-field">
      <label htmlFor={`sf-${part}-${f}`}>{LABELS[f].label}</label>
      <Input
        id={`sf-${part}-${f}`}
        type={LABELS[f].type ?? 'text'}
        value={form[f] ?? ''}
        placeholder={LABELS[f].placeholder}
        onChange={(e) => setForm((prev) => ({ ...prev, [f]: e.target.value }))}
        autoComplete="off"
        spellCheck={false}
      />
      {LABELS[f].hint && <span className="sf-hint">{LABELS[f].hint}</span>}
    </div>
  )

  // Each step's tick, or why it isn't ticked yet.
  const jack = saved?.jack ?? status?.jack ?? '@wenn'
  const problem = status ? proxyProblem(status) : 'none'
  const step1: [StepState, string | null] = changed('exchangeUrl', 'jack')
    ? ['todo', 'Save to check.']
    : !status
      ? ['todo', null]
      : status.connected || problem === 'token-refused'
        ? ['done', null]
        : problem === 'proxy'
          ? ['fail', proxyMessage(status)]
          : problem === 'no-token'
            ? ['todo', 'Checked once your token is saved.']
            : ['todo', 'Checking...']
  const step2: [StepState, string | null] = changed('familiarToken')
    ? ['todo', 'Save to check.']
    : !status
      ? ['todo', null]
      : !status.tokenSet
        ? ['todo', null]
        : problem === 'token-refused'
          ? ['fail', tokenRefusedMessage(jack)]
          : status.connected
            ? ['done', null]
            : problem === 'proxy'
              ? ['todo', 'Saved. Checked once Séance Proxy answers.']
              : ['todo', 'Checking...']
  const model = saved?.ollamaModel || status?.model || 'gemma4:12b'
  const step3: [StepState, string | null] = changed('ollamaModel', 'ollamaHost')
    ? ['todo', 'Save or test to check.']
    : test
      ? [test.ok ? 'done' : 'fail', testMessage(test, status, model)]
      : !status
        ? ['todo', null]
        : status.ollamaReachable
          ? ['done', 'Ollama is answering. Test model checks that the model itself replies.']
          : ['fail', ollamaMessage(status.ollamaHost)]

  const more = (
    <div className="sf-form">
      {MORE_FIELDS.map(input)}
    </div>
  )

  return (
    <div className="sf-settings">
      {showSteps && (
        <ol className="sf-steps">
          <Step n={1} title="Séance Proxy URL and your jack" state={step1[0]} message={step1[1]}>
            <div className="sf-form">
              {input('exchangeUrl')}
              {input('jack')}
            </div>
          </Step>
          <Step n={2} title="Paste your familiar token" state={step2[0]} message={step2[1]}>
            <div className="sf-field">
              <label htmlFor={`sf-${part}-token`}>Familiar token</label>
              <Input
                id={`sf-${part}-token`}
                type="password"
                value={token}
                placeholder={saved?.tokenSet ? 'Saved · paste a new one to replace it' : 'Paste the token'}
                onChange={(e) => setToken(e.target.value)}
                autoComplete="new-password"
              />
              <span className="sf-hint">
                The {tokenVar(jack)} value from Séance Proxy's .env. It is never shown again.
              </span>
            </div>
          </Step>
          <Step n={3} title="The local model" state={step3[0]} message={step3[1]}>
            <div className="sf-form">
              {input('ollamaModel')}
              {input('ollamaHost')}
            </div>
            <div className="sf-actions start">
              <Btn busy={testing} disabled={busy} onClick={runTest} data-testid="test-model">
                Test model
              </Btn>
            </div>
          </Step>
        </ol>
      )}
      {part === 'all' && (
        <details className="sf-more">
          <summary>More settings</summary>
          {more}
        </details>
      )}
      {part === 'more' && (
        <div className="sf-more">
          <div className="sf-more-title">More settings</div>
          {more}
        </div>
      )}
      <div className="sf-actions start">
        <Btn primary busy={busy} disabled={!dirty || busy} onClick={() => void save()}>
          Save
        </Btn>
        {message && <span className={message.error ? 'sf-warn' : 'sf-note'}>{message.text}</span>}
      </div>
    </div>
  )
}

// ── the page ──

export default function SeanceFamiliar() {
  const sdkApi = useAppApi()
  const theme = useTheme()
  const api = useMemo(() => backend(sdkApi), [sdkApi])
  const notify = useNotify()
  const setBadge = useNavBadge()
  const [status, setStatus] = useState<Status | null>(null)
  const [pending, setPending] = useState<Call[]>([])
  const [recent, setRecent] = useState<Call[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set())
  const [now, setNow] = useState(() => Date.now())
  const [settingsOpen, setSettingsOpen] = useState(false)
  // Once connected, the setup card stays away for this visit, so saving a setting
  // (which reconnects) doesn't flash it back. A missing token always brings it back.
  const [setupDone, setSetupDone] = useState(false)
  const known = useRef<Set<string> | null>(null)
  const inFlight = useRef(false)
  const panelRef = useRef<HTMLDivElement>(null)

  const refresh = useCallback(async () => {
    if (inFlight.current) return
    inFlight.current = true
    try {
      const [s, c] = await Promise.all([api.status(), api.calls()])
      setStatus(s)
      setPending(c.pending)
      setRecent(c.recent)
      setError(null)
      const ids = new Set(c.pending.map((p) => p.callId))
      if (known.current) {
        for (const p of c.pending) {
          if (!known.current.has(p.callId)) notify(`${p.caller || 'Someone'} is calling ${s.jack} about ${p.topic}`, { type: 'info' })
        }
        for (const id of ids) known.current.add(id)
      } else {
        known.current = ids // calls already waiting when the page opened are not toasted again
      }
    } catch (err) {
      setError(describeError(err))
    } finally {
      inFlight.current = false
    }
  }, [api, notify])

  useEffect(() => {
    void refresh()
    const timer = setInterval(() => void refresh(), POLL_MS)
    return () => clearInterval(timer)
  }, [refresh])

  // The countdowns tick every second.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const ready = isReady(status)
  const showSetup = !!status && (!status.tokenSet || (!setupDone && !ready))
  const setupShown = useRef(false)
  useEffect(() => {
    if (showSetup) setupShown.current = true
  }, [showSetup])
  useEffect(() => {
    if (ready && !setupDone) {
      setSetupDone(true)
      if (setupShown.current) notify('Your familiar is connected.', { type: 'success' })
    }
  }, [ready, setupDone, notify])

  const waiting = pending.length
  useEffect(() => setBadge(waiting), [waiting, setBadge])

  useEffect(() => {
    if (settingsOpen) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [settingsOpen])

  const act = async (id: string, run: () => Promise<unknown>, done: string) => {
    setBusyIds((prev) => new Set(prev).add(id))
    try {
      await run()
      notify(done, { type: 'success' })
    } catch (err) {
      notify(describeError(err), { type: 'error' })
    } finally {
      setBusyIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      void refresh()
    }
  }

  const onPlugs = (message: string, isError?: boolean) => {
    notify(message, { type: isError ? 'error' : 'success' })
    void refresh()
  }

  const jack = status?.jack ?? '@wenn'
  const line = headline(status, error)
  return (
    <div className="sf-root" data-sf-theme={theme.mode === 'light' ? 'light' : 'dark'}>
      <style>{CSS}</style>
      <div className="sf-body">
        <div className="sf-top">
          <div className={`sf-status ${line.tone}`} role="status" data-testid="status-line">
            <Dot tone={line.tone} />
            <span>{line.text}</span>
          </div>
          <Btn onClick={() => setSettingsOpen((o) => !o)} aria-expanded={settingsOpen} aria-controls="sf-settings-panel" data-testid="settings-button">
            Settings
          </Btn>
        </div>

        {status?.paused && <PulledBanner status={status} api={api} onChange={onPlugs} />}

        {showSetup && (
          <Card className="sf-setup" data-testid="setup-card">
            <CardTitle>Set up your familiar</CardTitle>
            <SettingsForm api={api} status={status} part="setup" onSaved={() => void refresh()} />
          </Card>
        )}

        <section>
          <h2 className="sf-section-title">
            Waiting for you{waiting > 0 && <span className="sf-count">{waiting}</span>}
          </h2>
          {waiting === 0 ? (
            <Quiet jack={jack} />
          ) : (
            <div className="sf-cards">
              {pending.map((call) => (
                <CallCard
                  key={call.callId}
                  call={call}
                  now={now}
                  busy={busyIds.has(call.callId)}
                  onSend={(value) => act(call.callId, () => api.approve(call.callId, value), `Sent ${value} to ${call.caller || 'the caller'}.`)}
                  onSkip={() => act(call.callId, () => api.deny(call.callId), 'Not answered. Nothing was sent.')}
                />
              ))}
            </div>
          )}
        </section>

        <Recent calls={recent} />

        {settingsOpen && (
          <div ref={panelRef} id="sf-settings-panel">
            <Card className="sf-panel" data-testid="settings-panel">
              <div className="sf-panel-head">
                <CardTitle>Settings</CardTitle>
                <Btn onClick={() => setSettingsOpen(false)}>Close</Btn>
              </div>
              <SettingsForm api={api} status={status} part={showSetup ? 'more' : 'all'} onSaved={() => void refresh()} />
              <Plugs status={status} api={api} onChange={onPlugs} />
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
