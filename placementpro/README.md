# PlacementPro v4 — Full-Stack Setup

A monochrome campus placement intelligence platform powered by Claude AI.

---

## Project Structure

```
placementpro/
├── backend/          ← Express API proxy (Node.js)
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/         ← React + Vite app
│   ├── src/
│   │   ├── App.jsx   ← Main PlacementPro component
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js ≥ 18
- An [Anthropic API key](https://console.anthropic.com)

---

### Step 1 — Set up the Backend

```bash
cd backend
npm install

# Create your .env file from the template
cp .env.example .env
```

Open `.env` and replace the placeholder with your real Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Start the backend:

```bash
npm start
# or for auto-reload during development:
npm run dev
```

The backend will start on **http://localhost:3001**.

---

### Step 2 — Set up the Frontend

Open a **new terminal tab**:

```bash
cd frontend
npm install
npm run dev
```

Vite starts on **http://localhost:5173** and automatically proxies all
`/api/*` requests to `http://localhost:3001` — no extra config needed.

---

### Step 3 — Open the App

Visit **http://localhost:5173** in your browser.

Choose a role (Student / TPO / Alumni) to enter the platform.

All Claude AI features (chatbot, AI Insight Engine, Career Compass)
will work once the backend is running with a valid API key.

---

## API Endpoints (Backend)

| Method | Path         | Description                                |
|--------|--------------|--------------------------------------------|
| POST   | /api/claude  | Proxy to Anthropic `/v1/messages`          |
| GET    | /api/health  | Liveness check (shows if key is set)       |

**Request body for `/api/claude`:**
```json
{
  "model":      "claude-sonnet-4-20250514",
  "max_tokens": 1000,
  "system":     "optional system prompt",
  "messages":   [{ "role": "user", "content": "Hello!" }]
}
```

---

## Security Notes

- The Anthropic API key **never leaves the backend server**.
- The frontend only calls `/api/claude` (your own Express server).
- Add `.env` to your `.gitignore` — it is already excluded by default.
- For production, deploy the backend to a server with proper env vars,
  and build the frontend (`npm run build`) to serve statically.

---

## Production Build

```bash
# Build the frontend
cd frontend
npm run build
# Static files land in frontend/dist/ — serve with any static host

# Run backend in production
cd backend
NODE_ENV=production npm start
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "ANTHROPIC_API_KEY is not set" | Add the key to `backend/.env` |
| CORS error in browser | Make sure backend is running on port 3001 |
| Vite proxy 502 | Backend isn't running — start it first |
| AI features show fallback data | Check backend console for Anthropic errors |
