# Outfit AI — React frontend + open-source LLM

A React (Vite) app with an input form for **upper body**, **lower body** and **footwear**.
The form data goes to a small Node/Express server, which calls an **open-source LLM**
(Llama, Mistral, Qwen, etc.) through any OpenAI-compatible API and returns a rating + suggestions.

```
React form  ──►  /api/outfit-advice (Express, server/index.js)  ──►  Ollama / Groq / OpenRouter
```

## 1. Requirements
- Node.js 18 or newer
- VS Code

## 2. Setup (in the VS Code terminal)
```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

## 3. Choose your open-source LLM (edit `.env`)

**Option A — Ollama (local, free, no key)**
```bash
# install from https://ollama.com then:
ollama pull llama3.2
```
Keep the default `.env` values (`LLM_BASE_URL=http://localhost:11434/v1`, `LLM_MODEL=llama3.2`).

**Option B — Groq (free API key, hosted Llama)**
```
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=llama-3.3-70b-versatile
LLM_API_KEY=your_key
```

**Option C — OpenRouter**
```
LLM_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=meta-llama/llama-3.3-70b-instruct:free
LLM_API_KEY=your_key
```
Model names change over time — check the provider's model list if you get a 404.

## 4. Run
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend:  http://localhost:5000 (health check: `/api/health`)

## 5. Host it (one server for everything)
```bash
npm run build
npm start        # serves dist/ + API on http://localhost:5000
```
Deploy this same folder to Render, Railway, or any Node host. Set the `.env` values
as environment variables there. Ollama is local only, so use Groq/OpenRouter when hosting online.

## Project structure
```
outfit-ai/
├── server/index.js            Express proxy to the LLM (keeps API key private)
├── src/
│   ├── main.jsx               React entry
│   ├── App.jsx                Page + state
│   ├── api.js                 fetch helpers
│   ├── App.css                Styles
│   └── components/
│       ├── OutfitForm.jsx     Upper body / lower body / footwear form
│       └── Result.jsx         Shows score and suggestions
├── index.html
├── vite.config.js             Proxies /api -> :5000 in dev
├── package.json
└── .env.example
```
