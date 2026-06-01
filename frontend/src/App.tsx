// TruthLens — Editorial Magazine UI

import { useState, useEffect } from 'react'
import type { JSX } from 'react'
import './App.css'
import type { Verdict, InputTab, Analysis, HistoryEntry, VerdictMeta } from './types'
import { getScoreColor, timeAgo } from './utils'

// ─── Constants ────────────────────────────────────────────

const SERVER = 'https://truthlens-production-8037.up.railway.app'

interface Example { label: string; text: string }

const EXAMPLES: Example[] = [
  { label: 'Health',   text: 'Scientists discover that drinking bleach cures cancer instantly, study confirms' },
  { label: 'Science',  text: 'NASA confirms Earth is actually flat based on new classified satellite images' },
  { label: 'Politics', text: 'Government secretly adding mind control chemicals to tap water since 1985' },
  { label: 'Finance',  text: 'Bitcoin guaranteed to reach $1 million by December 2024, top economists confirm' },
  { label: 'Hindi',    text: 'भारत सरकार ने सभी छात्रों को मुफ्त लैपटॉप देने की घोषणा की, कल से मिलेंगे' },
  { label: 'Tech',     text: 'Apple secretly records all conversations even when phone is off, whistleblower reveals' },
]

const VERDICT_CONFIG: Record<Verdict, VerdictMeta> = {
  'LIKELY TRUE':  { cls: 'v-true',       icon: '✓', label: 'Likely True',  color: '#14532d' },
  'LIKELY FALSE': { cls: 'v-false',      icon: '✗', label: 'Likely False', color: '#7f1d1d' },
  'MISLEADING':   { cls: 'v-misleading', icon: '!', label: 'Misleading',   color: '#78350f' },
  'UNVERIFIED':   { cls: 'v-unverified', icon: '?', label: 'Unverified',   color: '#1e3a5f' },
}

const TEXT_STEPS: string[] = [
  'Reading article content...',
  'Identifying key claims...',
  'Cross-referencing sources...',
  'Generating verdict...',
]
const URL_STEPS: string[] = [
  'Fetching article from URL...',
  'Extracting content...',
  'Analyzing credibility...',
  'Generating verdict...',
]

// ─── Hero Section ─────────────────────────────────────────

function HeroSection(): JSX.Element {
  return (
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-text">
          <div className="hero-kicker">AI Fact-Checking</div>
          <h2 className="hero-headline">
            Stop<br />Misinformation<br />Before It<br />Spreads.
          </h2>
          <p className="hero-desc">
            Paste any headline or article URL. Our AI instantly analyzes credibility, flags red flags, and tells you how to verify.
          </p>
          <div className="hero-stats">
            <div className="hstat"><span className="hstat-n">Llama 3.3</span><span className="hstat-l">AI Model</span></div>
            <div className="hstat-div" />
            <div className="hstat"><span className="hstat-n">Free</span><span className="hstat-l">No Cost</span></div>
            <div className="hstat-div" />
            <div className="hstat"><span className="hstat-n">&lt;3s</span><span className="hstat-l">Analysis</span></div>
          </div>
        </div>

        <div className="hero-illustration">
          <svg viewBox="0 0 320 380" fill="none" xmlns="http://www.w3.org/2000/svg" className="hero-svg">
            <rect x="28" y="28" width="240" height="310" rx="4" fill="#c8c4bc" />
            <rect x="20" y="20" width="240" height="310" rx="4" fill="white" stroke="#111" strokeWidth="2" />
            <rect x="20" y="20" width="240" height="40" rx="4" fill="#111" />
            <rect x="20" y="44" width="240" height="16" fill="#111" />
            <text x="140" y="47" textAnchor="middle" fontSize="13" fontWeight="900" fill="white" fontFamily="Georgia, serif" letterSpacing="3">THE DAILY NEWS</text>
            <rect x="36" y="74" width="208" height="16" rx="2" fill="#111" opacity="0.9" />
            <rect x="36" y="96" width="160" height="10" rx="2" fill="#111" opacity="0.5" />
            <line x1="36" y1="116" x2="244" y2="116" stroke="#111" strokeWidth="1" />
            <rect x="36" y="124" width="96" height="80" rx="2" fill="#e8e4de" stroke="#ccc" strokeWidth="1" />
            <circle cx="84" cy="148" r="16" fill="#bbb" />
            <ellipse cx="84" cy="185" rx="22" ry="16" fill="#bbb" />
            <rect x="144" y="124" width="100" height="7" rx="2" fill="#ccc" />
            <rect x="144" y="137" width="88" height="7" rx="2" fill="#ccc" />
            <rect x="144" y="150" width="100" height="7" rx="2" fill="#ccc" />
            <rect x="144" y="163" width="76" height="7" rx="2" fill="#ccc" />
            <rect x="144" y="176" width="94" height="7" rx="2" fill="#ccc" />
            <rect x="144" y="189" width="80" height="7" rx="2" fill="#ccc" />
            <rect x="36" y="218" width="208" height="7" rx="2" fill="#ddd" />
            <rect x="36" y="231" width="180" height="7" rx="2" fill="#ddd" />
            <rect x="36" y="244" width="200" height="7" rx="2" fill="#ddd" />
            <line x1="36" y1="260" x2="244" y2="260" stroke="#ddd" strokeWidth="1" />
            <rect x="36" y="270" width="96" height="7" rx="2" fill="#ddd" />
            <rect x="36" y="283" width="80" height="7" rx="2" fill="#ddd" />
            <rect x="36" y="296" width="88" height="7" rx="2" fill="#ddd" />
            <rect x="148" y="270" width="96" height="7" rx="2" fill="#ddd" />
            <rect x="148" y="283" width="72" height="7" rx="2" fill="#ddd" />
            <rect x="148" y="296" width="88" height="7" rx="2" fill="#ddd" />
            <circle cx="222" cy="168" r="70" fill="white" fillOpacity="0.92" stroke="#111" strokeWidth="3" />
            <circle cx="222" cy="168" r="58" fill="none" stroke="#111" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.4" />
            <line x1="268" y1="212" x2="302" y2="248" stroke="#111" strokeWidth="12" strokeLinecap="round" />
            <line x1="268" y1="212" x2="302" y2="248" stroke="#444" strokeWidth="6" strokeLinecap="round" />
            <circle cx="222" cy="168" r="38" fill="#dcfce7" stroke="#14532d" strokeWidth="2.5" />
            <text x="222" y="160" textAnchor="middle" fontSize="28" fontWeight="900" fill="#14532d" fontFamily="Georgia,serif">✓</text>
            <text x="222" y="180" textAnchor="middle" fontSize="9" fontWeight="800" fill="#14532d" letterSpacing="2" fontFamily="sans-serif">VERIFIED</text>
          </svg>
          <div className="hero-badge hero-badge-1">AI Powered</div>
          <div className="hero-badge hero-badge-2">Instant Analysis</div>
          <div className="hero-badge hero-badge-3">Free to Use</div>
        </div>
      </div>
    </section>
  )
}

// ─── Circular Gauge ───────────────────────────────────────

function CredibilityGauge({ score }: { score: number }): JSX.Element {
  const r     = 52
  const circ  = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color  = getScoreColor(score)
  return (
    <div className="gauge-wrap">
      <svg viewBox="0 0 130 130" className="gauge-svg">
        <circle cx="65" cy="65" r={r} fill="none" stroke="#e5e2dc" strokeWidth="10" />
        <circle
          cx="65" cy="65" r={r}
          fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
        />
        <text x="65" y="60" textAnchor="middle" fontSize="26" fontWeight="900" fill={color} fontFamily="Georgia,serif">{score}</text>
        <text x="65" y="76" textAnchor="middle" fontSize="10" fill="#888" fontFamily="sans-serif">out of 100</text>
      </svg>
      <div className="gauge-label">Credibility Score</div>
    </div>
  )
}

// ─── Loading ──────────────────────────────────────────────

function LoadingAnimation({ step, steps }: { step: number; steps: string[] }): JSX.Element {
  return (
    <div className="loading-wrap">
      <div className="loading-bar-track">
        <div className="loading-bar-fill" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
      <div className="loading-steps">
        {steps.map((s, i) => (
          <div key={i} className={`lstep ${i === step ? 'active' : i < step ? 'done' : ''}`}>
            <span className="lstep-num">{String(i + 1).padStart(2, '0')}</span>
            <span className="lstep-text">{s}</span>
            {i < step && <span className="lstep-check">✓</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── MetaBadges ───────────────────────────────────────────

function MetaBadges({ language, category }: { language?: string; category?: string }): JSX.Element | null {
  if (!language && !category) return null
  return (
    <div className="meta-row">
      {language && <span className="meta-tag">Language: {language}</span>}
      {category && <span className="meta-tag">Category: {category}</span>}
    </div>
  )
}

// ─── Share Button ─────────────────────────────────────────

function ShareButton({ analysis, inputText }: { analysis: Analysis; inputText: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  async function handle(): Promise<void> {
    const txt = [
      'TruthLens Analysis',
      `"${inputText.slice(0, 120)}"`,
      `Verdict: ${analysis.verdict}`,
      `Credibility: ${analysis.credibility_score}/100`,
      analysis.reasoning,
      'Verified with TruthLens',
    ].join('\n\n')
    try { await navigator.clipboard.writeText(txt); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ }
  }
  return (
    <button className={`share-btn ${copied ? 'copied' : ''}`} onClick={() => void handle()}>
      {copied ? 'Copied!' : 'Share Result'}
    </button>
  )
}

// ─── Result Card ──────────────────────────────────────────

function ResultCard({ analysis, inputText }: { analysis: Analysis; inputText: string }): JSX.Element {
  const cfg = VERDICT_CONFIG[analysis.verdict] ?? VERDICT_CONFIG['UNVERIFIED']
  return (
    <div className="result-card">
      <div className="result-header-row">
        <div className={`verdict-stamp ${cfg.cls}`}>
          <span className="verdict-icon">{cfg.icon}</span>
          <span className="verdict-label">{cfg.label}</span>
        </div>
        <ShareButton analysis={analysis} inputText={inputText} />
      </div>

      <div className="result-score-row">
        <CredibilityGauge score={analysis.credibility_score} />
        <div className="result-score-right">
          <MetaBadges language={analysis.detected_language} category={analysis.topic_category} />
          <div className="rsection">
            <div className="rsection-title">Analysis</div>
            <p className="rsection-body">{analysis.reasoning}</p>
          </div>
        </div>
      </div>

      <div className="result-divider" />

      {analysis.red_flags.length > 0 && (
        <div className="rsection">
          <div className="rsection-title">Red Flags</div>
          <ul className="flags-list">
            {analysis.red_flags.map((f, i) => (
              <li key={i} className="flag-item">
                <span className="flag-bullet">—</span><span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rsection verify-box">
        <div className="rsection-title">How to Verify</div>
        <p className="rsection-body">{analysis.suggestions}</p>
      </div>
    </div>
  )
}

// ─── History Chart ────────────────────────────────────────

function HistoryChart({ history }: { history: HistoryEntry[] }): JSX.Element | null {
  if (history.length < 2) return null
  const recent = [...history].slice(0, 8).reverse()
  return (
    <div className="hchart">
      <div className="hchart-label">Score Trend</div>
      <div className="hchart-bars">
        {recent.map((h) => (
          <div key={h.id} className="hbar" title={`${h.inputText}\nScore: ${h.credibility_score}`}>
            <span className="hbar-num" style={{ color: getScoreColor(h.credibility_score) }}>{h.credibility_score}</span>
            <div className="hbar-track">
              <div className="hbar-fill" style={{ height: `${h.credibility_score}%`, background: getScoreColor(h.credibility_score) }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── History Sidebar ──────────────────────────────────────

interface SidebarProps {
  history: HistoryEntry[]
  open: boolean
  onClose: () => void
  onReload: (entry: HistoryEntry) => void
  onClear: () => void
}

function HistorySidebar({ history, open, onClose, onReload, onClear }: SidebarProps): JSX.Element {
  return (
    <>
      <div className={`h-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`h-sidebar ${open ? 'open' : ''}`}>
        <div className="h-header">
          <span className="h-title">History</span>
          <button className="h-close" onClick={onClose}>✕</button>
        </div>
        <HistoryChart history={history} />
        {history.length === 0 ? (
          <div className="h-empty">No analyses yet.<br />Start by checking a headline!</div>
        ) : (
          <>
            <div className="h-list">
              {history.map((h) => {
                const cfg   = VERDICT_CONFIG[h.verdict] ?? VERDICT_CONFIG['UNVERIFIED']
                const color = getScoreColor(h.credibility_score)
                return (
                  <div key={h.id} className="h-item" onClick={() => onReload(h)}>
                    <div className="h-item-top">
                      <span className={`h-verdict ${cfg.cls}`}>{cfg.icon} {cfg.label}</span>
                      <span className="h-time">{timeAgo(h.timestamp)}</span>
                    </div>
                    <p className="h-text">{h.inputText}{h.inputText.length >= 100 ? '…' : ''}</p>
                    <div className="h-bar-row">
                      <div className="h-minibar"><div style={{ width: `${h.credibility_score}%`, background: color }} /></div>
                      <span className="h-score" style={{ color }}>{h.credibility_score}</span>
                    </div>
                  </div>
                )
              })}
            </div>
            <button className="h-clear" onClick={onClear}>Clear History</button>
          </>
        )}
      </aside>
    </>
  )
}

// ─── App ──────────────────────────────────────────────────

export default function App(): JSX.Element {
  const [tab, setTab]             = useState<InputTab>('text')
  const [text, setText]           = useState<string>('')
  const [url, setUrl]             = useState<string>('')
  const [loading, setLoading]     = useState<boolean>(false)
  const [step, setStep]           = useState<number>(0)
  const [result, setResult]       = useState<Analysis | null>(null)
  const [lastInput, setLastInput] = useState<string>('')
  const [error, setError]         = useState<string | null>(null)
  const [history, setHistory]     = useState<HistoryEntry[]>([])
  const [histOpen, setHistOpen]   = useState<boolean>(false)

  const steps = tab === 'url' ? URL_STEPS : TEXT_STEPS

  useEffect(() => {
    fetch(`${SERVER}/api/history`)
      .then(r => r.json())
      .then((d: { success: boolean; history: HistoryEntry[] }) => { if (d.success && Array.isArray(d.history)) setHistory(d.history) })
      .catch(() => { /* history unavailable — silently skip */ })
  }, [])

  useEffect(() => {
    if (!loading) { setStep(0); return }
    const id = setInterval(() => setStep(s => Math.min(s + 1, steps.length - 1)), 950)
    return () => clearInterval(id)
  }, [loading, steps.length])

  async function addToHistory(analysis: Analysis, inputText: string, inputType: InputTab): Promise<void> {
    const entry = {
      timestamp:        new Date().toISOString(),
      inputText:        inputText.slice(0, 100),
      inputType,
      verdict:          analysis.verdict,
      credibility_score: analysis.credibility_score,
      topic_category:   analysis.topic_category ?? '',
    }
    try {
      const res  = await fetch(`${SERVER}/api/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      })
      const data = await res.json() as { success: boolean; id: string }
      if (data.success) {
        setHistory(prev => [{ ...entry, id: data.id }, ...prev].slice(0, 50))
      }
    } catch { /* history save failed — silently skip */ }
  }

  async function analyze(): Promise<void> {
    const isUrl = tab === 'url'
    const input = isUrl ? url.trim() : text.trim()
    if (!input) return
    setLoading(true); setResult(null); setError(null); setLastInput(input)
    try {
      const endpoint = isUrl ? `${SERVER}/api/analyze-url` : `${SERVER}/api/analyze`
      const body     = isUrl ? { url: input } : { text: input }
      const res      = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json() as { success: boolean; analysis: Analysis; error?: string }
      if (!res.ok || !data.success) throw new Error(data.error ?? 'Analysis failed.')
      setResult(data.analysis); void addToHistory(data.analysis, input, tab)
    } catch (err: unknown) {
      const msg = err instanceof TypeError
        ? 'Cannot reach server. Make sure backend is running on port 3002.'
        : err instanceof Error ? err.message : 'Unknown error'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function switchTab(t: InputTab): void { setTab(t); setResult(null); setError(null) }

  function handleHistoryReload(e: HistoryEntry): void {
    if (e.inputType === 'url') { switchTab('url'); setUrl(e.inputText) }
    else { switchTab('text'); setText(e.inputText) }
    setHistOpen(false); setResult(null); setError(null)
  }

  const canAnalyze = !loading && (tab === 'text' ? text.trim().length >= 10 : url.trim().length > 5)

  return (
    <div className="app">

      <header className="header">
        <div className="header-util">
          <div className="util-left">
            {history.length > 0 && <span className="util-stat">{history.length} analyzed</span>}
          </div>
          <button className="hist-btn" onClick={() => setHistOpen(true)}>
            History {history.length > 0 && <span className="hist-count">{history.length}</span>}
          </button>
        </div>
        <div className="masthead">
          <h1 className="logo-text">TruthLens<sup className="logo-tm">™</sup></h1>
        </div>
        <div className="header-rule" />
        <p className="tagline">AI-powered misinformation detection — analyze headlines, articles &amp; URLs</p>
      </header>

      <HeroSection />

      <main className="main">
        <div className="container">

          <div className="section-heading">
            <span className="section-tag">Fact Checker</span>
            <div className="section-rule" />
          </div>

          <nav className="tab-nav">
            <button className={`tab-btn ${tab === 'text' ? 'active' : ''}`} onClick={() => switchTab('text')}>Text Analysis</button>
            <span className="tab-sep">|</span>
            <button className={`tab-btn ${tab === 'url' ? 'active' : ''}`} onClick={() => switchTab('url')}>URL Analysis</button>
          </nav>

          {tab === 'text' && (
            <div className="examples-row">
              <span className="examples-label">Try an example</span>
              <div className="chips">
                {EXAMPLES.map((ex, i) => (
                  <button key={i} className="chip" onClick={() => { switchTab('text'); setText(ex.text) }}>{ex.label}</button>
                ))}
              </div>
            </div>
          )}

          <div className="input-card">
            {tab === 'text' ? (
              <>
                <label className="inp-label" htmlFor="txt-inp">News Headline or Article</label>
                <textarea
                  id="txt-inp" className="txt-area"
                  placeholder={`Paste a news headline or full article...\n\ne.g. "Scientists discover vaccine that cures all diseases overnight"`}
                  value={text} onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') void analyze() }}
                  rows={5} maxLength={5000} disabled={loading}
                />
                <div className="inp-footer">
                  <span className={`char-count ${text.length > 4500 ? 'warn' : ''}`}>{text.length} / 5000</span>
                  <span className="inp-hint">Ctrl + Enter to analyze</span>
                </div>
              </>
            ) : (
              <>
                <label className="inp-label" htmlFor="url-inp">Article URL</label>
                <div className="url-row">
                  <input
                    id="url-inp" className="url-inp" type="url"
                    placeholder="https://example.com/news-article"
                    value={url} onChange={e => setUrl(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') void analyze() }}
                    disabled={loading}
                  />
                </div>
                <p className="url-note">TruthLens fetches and analyzes the article automatically</p>
              </>
            )}
            <button className="analyze-btn" onClick={() => void analyze()} disabled={!canAnalyze}>
              {loading ? <><span className="btn-spin" />Analyzing...</> : 'Analyze Now →'}
            </button>
          </div>

          {loading && <LoadingAnimation step={step} steps={steps} />}

          {error && !loading && (
            <div className="error-card" role="alert">
              <span className="error-label">Error</span>
              <p className="error-msg">{error}</p>
            </div>
          )}

          {result && !loading && <ResultCard analysis={result} inputText={lastInput} />}

        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-logo">TruthLens™</span>
          <span className="footer-sep">|</span>
          <span>Powered by <strong>Groq × Llama 3.3 70B</strong></span>
          <span className="footer-sep">|</span>
          <span>Always verify through trusted sources</span>
        </div>
      </footer>

      <HistorySidebar
        history={history} open={histOpen}
        onClose={() => setHistOpen(false)}
        onReload={handleHistoryReload}
        onClear={() => {
          fetch(`${SERVER}/api/history`, { method: 'DELETE' }).catch(() => {})
          setHistory([])
        }}
      />
    </div>
  )
}
