import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 5000;
const BASE_URL = (process.env.LLM_BASE_URL || "http://localhost:11434/v1").replace(/\/$/, "");
const MODEL = process.env.LLM_MODEL || "llama3.2";
const API_KEY = process.env.LLM_API_KEY || "";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const clean = (v) => (typeof v === "string" ? v.trim().slice(0, 300) : "");

function describe(label, piece = {}) {
  const parts = [
    clean(piece.type) && `type: ${clean(piece.type)}`,
    clean(piece.color) && `color: ${clean(piece.color)}`,
    clean(piece.fit) && `fit: ${clean(piece.fit)}`,
    clean(piece.material) && `material: ${clean(piece.material)}`,
  ].filter(Boolean);
  return `${label}: ${parts.length ? parts.join(", ") : "not provided"}`;
}

function buildMessages(body) {
  const { upperBody, lowerBody, footwear, occasion, weather, gender, style, notes } = body;

  const system = `You are a friendly, expert fashion stylist. You review a person's outfit made of
upper body wear, lower body wear and footwear. Reply with ONLY valid JSON (no markdown, no extra text)
using exactly this shape:
{
  "score": <integer 1-10 for how well the outfit works for the occasion and weather>,
  "verdict": "<one short sentence summary>",
  "upperBody": { "feedback": "<short feedback>", "suggestion": "<a better or alternative option>" },
  "lowerBody": { "feedback": "<short feedback>", "suggestion": "<a better or alternative option>" },
  "footwear":  { "feedback": "<short feedback>", "suggestion": "<a better or alternative option>" },
  "colorTips": "<one or two sentences on color matching>",
  "accessories": ["<accessory idea>", "<accessory idea>", "<accessory idea>"]
}`;

  const user = `Please review this outfit.

${describe("Upper body", upperBody)}
${describe("Lower body", lowerBody)}
${describe("Footwear", footwear)}

Occasion: ${clean(occasion) || "casual"}
Weather: ${clean(weather) || "not specified"}
Gender / style identity: ${clean(gender) || "not specified"}
Preferred style: ${clean(style) || "not specified"}
Extra notes: ${clean(notes) || "none"}`;

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

// Models sometimes wrap JSON in ```json fences or add text. Extract the JSON object safely.
function parseJson(text) {
  if (!text) throw new Error("Empty response from model");
  const cleaned = text.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Model did not return JSON");
  return JSON.parse(cleaned.slice(start, end + 1));
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model: MODEL, baseUrl: BASE_URL, hasKey: Boolean(API_KEY) });
});

app.post("/api/outfit-advice", async (req, res) => {
  const { upperBody, lowerBody, footwear } = req.body || {};
  if (!upperBody?.type && !lowerBody?.type && !footwear?.type) {
    return res.status(400).json({ error: "Please fill in at least one clothing item." });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);

  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}),
      },
      body: JSON.stringify({
        model: MODEL,
        messages: buildMessages(req.body),
        temperature: 0.7,
        stream: false,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("LLM error:", response.status, detail);
      return res.status(502).json({
        error: `LLM provider returned ${response.status}. Check your .env settings and model name.`,
        detail: detail.slice(0, 500),
      });
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;

    try {
      return res.json({ advice: parseJson(content), model: MODEL });
    } catch {
      // Fallback: return the raw text so the UI can still show something useful
      return res.json({ advice: null, raw: content, model: MODEL });
    }
  } catch (err) {
    const message =
      err.name === "AbortError"
        ? "The model took too long to respond."
        : `Could not reach the LLM at ${BASE_URL}. Is Ollama running / is your API key correct?`;
    console.error("Request failed:", err.message);
    return res.status(500).json({ error: message });
  } finally {
    clearTimeout(timer);
  }
});

/* ------------------------------------------------------------------ */
/* Serve the built React app in production (npm run build && npm start) */
/* ------------------------------------------------------------------ */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, "..", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log(`Using model "${MODEL}" at ${BASE_URL}`);
});
