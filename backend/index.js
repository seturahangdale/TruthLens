// TruthLens - Backend Server
// Express + Groq (Llama 3.3) — Text & URL analysis

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');

const app = express();
const PORT = process.env.PORT || 3002;

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  methods: ['GET', 'POST'],
  credentials: true,
}));
app.use(express.json({ limit: '10kb' }));

// AI system prompt — returns structured JSON with all fields
const SYSTEM_PROMPT = `You are a fact-checking expert. Analyze the given news headline or article. Return ONLY a JSON object with these fields:
- verdict: 'LIKELY TRUE' | 'LIKELY FALSE' | 'MISLEADING' | 'UNVERIFIED'
- credibility_score: number 0-100
- reasoning: string (2-3 sentences explaining why)
- red_flags: array of strings (what makes it suspicious, empty array if none)
- suggestions: string (how to verify this news)
- detected_language: string (e.g. 'English', 'Hindi', 'Spanish', etc.)
- topic_category: string (e.g. 'Health', 'Politics', 'Science', 'Technology', 'Finance', 'Sports', 'Entertainment')

Respond with ONLY valid JSON, no markdown, no explanation outside the JSON.`;

// Strip HTML tags and extract plain text from a webpage
function extractTextFromHTML(html) {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 4000);
}

// Fetch and extract readable text from a URL using Node's built-in fetch (Node 18+)
async function fetchURLContent(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 TruthLens/1.0',
        'Accept': 'text/html,application/xhtml+xml,*/*',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    return extractTextFromHTML(html);
  } finally {
    clearTimeout(timeout);
  }
}

// Core AI analysis — shared by both text and URL endpoints
async function analyzeWithGroq(text) {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Analyze this news content:\n\n${text.trim()}` },
    ],
    temperature: 0.3,
    max_tokens: 1024,
  });

  const raw = completion.choices[0].message.content;
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const analysis = JSON.parse(cleaned);
  analysis.credibility_score = Math.max(0, Math.min(100, Number(analysis.credibility_score)));
  return analysis;
}

// Shared error handler for Groq API errors
function handleGroqError(error, res) {
  console.error('Groq API error:', error.message);
  if (error.status === 401) return res.status(500).json({ error: 'Invalid API key. Check GROQ_API_KEY in .env' });
  if (error.status === 429) return res.status(429).json({ error: 'Rate limit reached. Wait a moment and try again.' });
  if (error instanceof SyntaxError) return res.status(500).json({ error: 'AI returned unexpected format. Please try again.' });
  res.status(500).json({ error: 'Analysis failed. Please try again.' });
}

// POST /api/analyze — analyze plain text
app.post('/api/analyze', async (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== 'string') return res.status(400).json({ error: 'A "text" field is required.' });
  if (text.trim().length < 10) return res.status(400).json({ error: 'Text is too short to analyze.' });
  if (text.length > 5000) return res.status(400).json({ error: 'Text too long. Max 5000 characters.' });

  try {
    const analysis = await analyzeWithGroq(text);
    res.json({ success: true, analysis });
  } catch (err) {
    handleGroqError(err, res);
  }
});

// POST /api/analyze-url — fetch article from URL then analyze
app.post('/api/analyze-url', async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== 'string') return res.status(400).json({ error: 'A "url" field is required.' });

  // Validate URL format and protocol
  let parsed;
  try {
    parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ error: 'Only http:// and https:// URLs are supported.' });
    }
  } catch {
    return res.status(400).json({ error: 'Invalid URL. Please enter a valid web address.' });
  }

  try {
    const text = await fetchURLContent(url);
    if (!text || text.length < 50) {
      return res.status(400).json({ error: 'Could not extract content from this URL. Try pasting the article text directly.' });
    }
    const analysis = await analyzeWithGroq(text);
    res.json({ success: true, analysis, chars_extracted: text.length });
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(408).json({ error: 'URL took too long to load. Try pasting the article text directly.' });
    }
    if (err.message?.startsWith('HTTP ')) {
      return res.status(400).json({ error: `Could not access URL (${err.message}). The site may block automated requests.` });
    }
    handleGroqError(err, res);
  }
});

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'TruthLens API', model: 'llama-3.3-70b-versatile' }));

app.listen(PORT, () => {
  console.log(`\nTruthLens server running on http://localhost:${PORT}`);
  console.log(`Groq API key configured: ${process.env.GROQ_API_KEY ? 'YES ✓' : 'NO — set GROQ_API_KEY in .env'}\n`);
});
