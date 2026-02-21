/**
 * PlacementPro — Express Backend (FIXED)
 * Proxies requests to the Anthropic Claude API securely.
 *
 * POST /api/claude  → forwards to https://api.anthropic.com/v1/messages
 * GET  /api/health  → liveness check
 */

require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const axios   = require("axios");

const app  = express();
const PORT = process.env.PORT || 3001;

/* ─────────────────────────────────────────────────────────────────────────
   CORS — fully open so any localhost port can call us (safe for local dev)
───────────────────────────────────────────────────────────────────────── */
app.use(cors());
app.options("*", cors());

app.use(express.json({ limit: "2mb" }));

/* ─── Request logger ─────────────────────────────────────────────────── */
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

/* ─── Health check ────────────────────────────────────────────────────── */
app.get("/api/health", (req, res) => {
  const keySet = !!process.env.ANTHROPIC_API_KEY;
  console.log("Health check — key set:", keySet);
  res.json({
    status:          "ok",
    timestamp:       new Date().toISOString(),
    anthropicKeySet: keySet,
    port:            PORT,
  });
});

/* ─── Claude proxy ────────────────────────────────────────────────────── */
app.post("/api/claude", async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY not set!");
    return res.status(500).json({
      error: "ANTHROPIC_API_KEY is not configured on the server. See backend/.env",
    });
  }

  const { messages, system, model, max_tokens } = req.body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required and must not be empty." });
  }

  const payload = {
    model:      model      || "claude-haiku-4-5-20251001",
    max_tokens: max_tokens || 1024,
    messages,
  };
  if (system && system.trim()) payload.system = system;

  console.log(`→ Anthropic  model=${payload.model}  msgs=${messages.length}`);

  try {
    const upstream = await axios.post(
      "https://api.anthropic.com/v1/messages",
      payload,
      {
        headers: {
          "Content-Type":      "application/json",
          "x-api-key":         apiKey,
          "anthropic-version": "2023-06-01",
        },
        timeout: 60_000,
      }
    );

    console.log(`✓ Anthropic OK  stop_reason=${upstream.data.stop_reason}`);
    return res.json(upstream.data);

  } catch (err) {
    if (err.response) {
      console.error("Anthropic error:", err.response.status, JSON.stringify(err.response.data));
      return res.status(err.response.status).json({
        error:   "Anthropic API error",
        status:  err.response.status,
        details: err.response.data,
      });
    }
    console.error("Proxy network error:", err.message);
    return res.status(502).json({ error: `Bad gateway: ${err.message}` });
  }
});

/* ─── 404 fallback ────────────────────────────────────────────────────── */
app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` }));

/* ─── Start ───────────────────────────────────────────────────────────── */
app.listen(PORT, () => {
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`✦  PlacementPro backend  →  http://localhost:${PORT}`);
  console.log(`   POST http://localhost:${PORT}/api/claude`);
  console.log(`   GET  http://localhost:${PORT}/api/health`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log("\n⚠  ANTHROPIC_API_KEY not set!");
    console.log("   1. Open backend/.env");
    console.log("   2. Add: ANTHROPIC_API_KEY=sk-ant-...");
    console.log("   3. Restart: Ctrl+C  then  npm start");
  } else {
    console.log("\n✓  ANTHROPIC_API_KEY loaded");
  }
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
});
