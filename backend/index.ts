// TruthLens — Backend Server
// Express + Groq (Llama 3.3) — Text & URL analysis

import 'dotenv/config'
import dns from 'dns'
dns.setServers(['8.8.8.8', '8.8.4.4'])
import express, { Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import Groq from 'groq-sdk'
import mongoose from 'mongoose'
import { analyzeTextSchema, analyzeUrlSchema } from './lib/schemas'
import { extractTextFromHTML } from './lib/html'
import { HistoryModel } from './lib/history.model'

// ─── Types ────────────────────────────────────────────────

type Verdict = 'LIKELY TRUE' | 'LIKELY FALSE' | 'MISLEADING' | 'UNVERIFIED'

interface Analysis {
  verdict: Verdict
  credibility_score: number
  reasoning: string
  red_flags: string[]
  suggestions: string
  detected_language?: string
  topic_category?: string
}

// ─── App setup ────────────────────────────────────────────

const app  = express()
const PORT = process.env['PORT'] ?? 3002

const groq = new Groq({ apiKey: process.env['GROQ_API_KEY'] })

// Security headers
app.use(helmet({ crossOriginResourcePolicy: false }))

// CORS
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000', /\.vercel\.app$/],
  methods: ['GET', 'POST', 'DELETE'],
  credentials: true,
}))

app.use(express.json({ limit: '10kb' }))

// Rate limiter: 20 analyze requests per IP per 15 minutes
const analyzeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a few minutes and try again.' },
})

app.use('/api/analyze', analyzeLimiter)
app.use('/api/analyze-url', analyzeLimiter)

// ─── AI system prompt ─────────────────────────────────────

const SYSTEM_PROMPT = `You are a fact-checking expert. Analyze the given news headline or article. Return ONLY a JSON object with these fields:
- verdict: 'LIKELY TRUE' | 'LIKELY FALSE' | 'MISLEADING' | 'UNVERIFIED'
- credibility_score: number 0-100
- reasoning: string (2-3 sentences explaining why)
- red_flags: array of strings (what makes it suspicious, empty array if none)
- suggestions: string (how to verify this news)
- detected_language: string (e.g. 'English', 'Hindi', 'Spanish', etc.)
- topic_category: string (e.g. 'Health', 'Politics', 'Science', 'Technology', 'Finance', 'Sports', 'Entertainment')

Respond with ONLY valid JSON, no markdown, no explanation outside the JSON.`

// ─── Core logic ───────────────────────────────────────────

async function fetchURLContent(url: string): Promise<string> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 TruthLens/1.0',
        'Accept': 'text/html,application/xhtml+xml,*/*',
      },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const html = await res.text()
    return extractTextFromHTML(html)
  } finally {
    clearTimeout(timeout)
  }
}

async function analyzeWithGroq(text: string): Promise<Analysis> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user',   content: `Analyze this news content:\n\n${text.trim()}` },
    ],
    temperature: 0.3,
    max_tokens: 1024,
  })

  const raw     = completion.choices[0]?.message.content ?? ''
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  const analysis = JSON.parse(cleaned) as Analysis
  analysis.credibility_score = Math.max(0, Math.min(100, Number(analysis.credibility_score)))
  return analysis
}

function handleGroqError(error: unknown, res: Response): void {
  const err = error as { status?: number; message?: string }
  console.error('Groq API error:', err.message)
  if (err.status === 401) { res.status(500).json({ error: 'Invalid API key. Check GROQ_API_KEY in .env' }); return }
  if (err.status === 429) { res.status(429).json({ error: 'Rate limit reached. Wait a moment and try again.' }); return }
  if (error instanceof SyntaxError) { res.status(500).json({ error: 'AI returned unexpected format. Please try again.' }); return }
  res.status(500).json({ error: 'Analysis failed. Please try again.' })
}

// ─── Routes ───────────────────────────────────────────────

app.post('/api/analyze', async (req: Request, res: Response) => {
  const parsed = analyzeTextSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Validation failed.' })
    return
  }
  try {
    const analysis = await analyzeWithGroq(parsed.data.text)
    res.json({ success: true, analysis })
  } catch (err) {
    handleGroqError(err, res)
  }
})

app.post('/api/analyze-url', async (req: Request, res: Response) => {
  const parsed = analyzeUrlSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Validation failed.' })
    return
  }
  try {
    const text = await fetchURLContent(parsed.data.url)
    if (!text || text.length < 50) {
      res.status(400).json({ error: 'Could not extract content from this URL. Try pasting the article text directly.' })
      return
    }
    const analysis = await analyzeWithGroq(text)
    res.json({ success: true, analysis, chars_extracted: text.length })
  } catch (err) {
    const e = err as { name?: string; message?: string }
    if (e.name === 'AbortError') {
      res.status(408).json({ error: 'URL took too long to load. Try pasting the article text directly.' })
      return
    }
    if (e.message?.startsWith('HTTP ')) {
      res.status(400).json({ error: `Could not access URL (${e.message}). The site may block automated requests.` })
      return
    }
    handleGroqError(err, res)
  }
})

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'TruthLens API', model: 'llama-3.3-70b-versatile' })
})

// ─── History routes ───────────────────────────────────────

app.get('/api/history', async (_req: Request, res: Response) => {
  try {
    const entries = await HistoryModel.find().sort({ _id: -1 }).limit(50).lean()
    const mapped  = entries.map(e => ({
      id:               String(e._id),
      timestamp:        e.timestamp,
      inputText:        e.inputText,
      inputType:        e.inputType,
      verdict:          e.verdict,
      credibility_score: e.credibility_score,
      topic_category:   e.topic_category,
    }))
    res.json({ success: true, history: mapped })
  } catch {
    res.status(500).json({ success: false, error: 'Failed to load history.' })
  }
})

app.post('/api/history', async (req: Request, res: Response) => {
  try {
    const { timestamp, inputText, inputType, verdict, credibility_score, topic_category } = req.body as {
      timestamp: string; inputText: string; inputType: 'text' | 'url'
      verdict: Verdict; credibility_score: number; topic_category: string
    }
    const entry = await HistoryModel.create({ timestamp, inputText, inputType, verdict, credibility_score, topic_category })
    res.json({ success: true, id: entry.id as string })
  } catch {
    res.status(500).json({ success: false, error: 'Failed to save history entry.' })
  }
})

app.delete('/api/history', async (_req: Request, res: Response) => {
  try {
    await HistoryModel.deleteMany({})
    res.json({ success: true })
  } catch {
    res.status(500).json({ success: false, error: 'Failed to clear history.' })
  }
})

// ─── Start ────────────────────────────────────────────────

const MONGO_URI = process.env['MONGODB_URI'] ?? ''

async function start(): Promise<void> {
  if (MONGO_URI) {
    try {
      await mongoose.connect(MONGO_URI)
      console.log('MongoDB connected ✓')
    } catch (err) {
      console.error('MongoDB connection failed:', (err as Error).message)
    }
  } else {
    console.warn('MONGODB_URI not set — history will not persist across restarts.')
  }

  app.listen(PORT, () => {
    console.log(`\nTruthLens server running on http://localhost:${PORT}`)
    console.log(`Groq API key configured: ${process.env['GROQ_API_KEY'] ? 'YES ✓' : 'NO — set GROQ_API_KEY in .env'}\n`)
  })
}

start()
