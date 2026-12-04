// Local harness: renders the Familiar page in a minimal Crew-like shell with the SDK mocked.
// `npm --prefix ui run harness`, then open the printed URL. Pick a state with `?state=setup`, `?state=call`,
// `?state=empty` or `?state=pulled` (default call). Add `theme=light` (default dark) for Crew's light mode,
// and `ring=1` to see a toast for a new call.
import { createRoot } from 'react-dom/client'
import App from '../src/App'
import { harnessTheme, ringAgain, useHarnessChrome } from './sdk-mock'

// A stand-in for Crew's own chrome in each mode. Crew also sets data-theme on <html>, as here.
const CHROME = {
  dark: { bg: '#0c0a09', nav: '#110b08', line: '#3a2619', text: '#b5a88e', strong: '#ede3cc', active: '#2b1b12', activeText: '#f4d58d', toast: '#2a1a11', toastLine: '#6b4a2b', toastText: '#ede3cc' },
  light: { bg: '#ffffff', nav: '#f4f4f5', line: '#e4e4e7', text: '#52525b', strong: '#18181b', active: '#e4e4e7', activeText: '#18181b', toast: '#ffffff', toastLine: '#d4d4d8', toastText: '#18181b' },
}[harnessTheme]
document.documentElement.dataset.theme = harnessTheme

function Shell() {
  const { badge, toasts } = useHarnessChrome()
  return (
    <div style={{ display: 'flex', height: '100vh', background: CHROME.bg, fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}>
      <nav style={{ width: 200, background: CHROME.nav, borderRight: `1px solid ${CHROME.line}`, padding: '18px 12px', color: CHROME.text, fontSize: 13, flex: 'none' }}>
        <div style={{ color: CHROME.strong, fontWeight: 700, marginBottom: 18 }}>Kiro Crew</div>
        <div style={{ padding: '8px 10px' }}>Chat</div>
        <div style={{ padding: '8px 10px' }}>Schedule</div>
        <div style={{ fontSize: 11, letterSpacing: '.18em', margin: '16px 10px 6px' }}>APPS</div>
        <div style={{ padding: '8px 10px', borderRadius: 8, background: CHROME.active, color: CHROME.activeText, display: 'flex', justifyContent: 'space-between' }}>
          Séance Familiar
          {badge > 0 && (
            <span data-testid="nav-badge" style={{ background: '#ffb547', color: '#0c0a09', borderRadius: 999, minWidth: 18, height: 18, fontSize: 11, fontWeight: 700, display: 'grid', placeItems: 'center' }}>
              {badge}
            </span>
          )}
        </div>
      </nav>
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <App />
      </main>
      <div style={{ position: 'fixed', right: 16, bottom: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map((t) => (
          <div key={t.id} role="status" style={{ background: CHROME.toast, border: `1px solid ${CHROME.toastLine}`, color: CHROME.toastText, borderRadius: 10, padding: '8px 12px', fontSize: 13 }}>
            {t.text}
          </div>
        ))}
      </div>
    </div>
  )
}

if (new URLSearchParams(location.search).has('ring')) setTimeout(ringAgain, 2500)
createRoot(document.getElementById('root')!).render(<Shell />)
