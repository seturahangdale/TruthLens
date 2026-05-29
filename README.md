# TruthLens — AI-Powered Fake News Detector

TruthLens analyzes news headlines and articles using Claude AI to detect misinformation, rate credibility, and suggest ways to verify content.

## Tech Stack

| Layer    | Tech                                  |
|----------|---------------------------------------|
| Frontend | React 19 + Vite, plain CSS (dark UI)  |
| Backend  | Node.js + Express                     |
| AI       | Anthropic Claude (`claude-sonnet-4-20250514`) |

## Project Structure

```
TruthLens/
├── server/
│   ├── index.js        # Express API server
│   ├── .env            # ANTHROPIC_API_KEY goes here
│   └── package.json
├── client/
│   ├── src/
│   │   ├── App.jsx     # Main UI component
│   │   ├── App.css     # Component styles
│   │   └── index.css   # Global styles & CSS vars
│   ├── index.html
│   └── vite.config.js
└── README.md
```

## Setup

### 1. Get an Anthropic API Key

Sign up at [console.anthropic.com](https://console.anthropic.com) and create an API key.

### 2. Configure the API Key

Open `server/.env` and replace the placeholder:

```env
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### 3. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 4. Run the App

Open **two terminals**:

**Terminal 1 — Start the backend:**
```bash
cd server
npm run dev
# Server starts at http://localhost:3002
```

**Terminal 2 — Start the frontend:**
```bash
cd client
npm run dev
# App opens at http://localhost:5173
```

Visit `http://localhost:5173` in your browser.

## API

### `POST /api/analyze`

**Request body:**
```json
{ "text": "Paste your news headline or article here..." }
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "verdict": "LIKELY FALSE",
    "credibility_score": 15,
    "reasoning": "This claim has no basis in verified science...",
    "red_flags": ["Extraordinary claim with no cited sources", "Uses emotional language"],
    "suggestions": "Check PubMed, WHO, or Reuters for verified reporting."
  }
}
```

### Verdict values

| Verdict       | Meaning                                        |
|---------------|------------------------------------------------|
| LIKELY TRUE   | Content appears credible and verifiable        |
| LIKELY FALSE  | Content contradicts known facts                |
| MISLEADING    | Technically accurate but presents false context |
| UNVERIFIED    | Cannot be confirmed or denied without more info |

## Notes

- Text input is capped at 5,000 characters.
- Always cross-check results with trusted news sources — AI analysis is a starting point, not a final verdict.
