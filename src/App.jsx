import React, { useEffect, useState } from "react";
import OutfitForm from "./components/OutfitForm.jsx";
import Result from "./components/Result.jsx";
import { getOutfitAdvice, checkHealth } from "./api.js";

const emptyForm = {
  upperBody: { type: "", color: "", fit: "", material: "" },
  lowerBody: { type: "", color: "", fit: "", material: "" },
  footwear: { type: "", color: "" },
  occasion: "",
  weather: "",
  gender: "",
  style: "",
  notes: "",
};

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [server, setServer] = useState(null);

  useEffect(() => {
    checkHealth()
      .then(setServer)
      .catch(() => setServer(false));
  }, []);

  const handleSubmit = async () => {
    setError("");
    setResult(null);

    const hasItem = form.upperBody.type || form.lowerBody.type || form.footwear.type;
    if (!hasItem) {
      setError("Please choose at least one item (upper body, lower body or footwear).");
      return;
    }

    setLoading(true);
    try {
      const data = await getOutfitAdvice(form);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(emptyForm);
    setResult(null);
    setError("");
  };

  return (
    <div className="page">
      <header className="hero">
        <h1>Outfit AI</h1>
        <p>Tell us what you're wearing — an open-source LLM will rate it and suggest improvements.</p>
        <div className={`status ${server ? "ok" : server === false ? "bad" : ""}`}>
          {server
            ? `Connected • model: ${server.model}`
            : server === false
            ? "Backend not reachable — run `npm run dev`"
            : "Checking backend…"}
        </div>
      </header>

      <main className="layout">
        <OutfitForm form={form} setForm={setForm} onSubmit={handleSubmit} onReset={handleReset} loading={loading} />

        <div className="side">
          {error && <div className="error">⚠️ {error}</div>}
          {loading && (
            <div className="card loading">
              <div className="spinner" />
              <p>The stylist is thinking…</p>
            </div>
          )}
          <Result result={result} />
          {!loading && !result && !error && (
            <div className="card placeholder">
              <p>👈 Fill in your outfit and press <strong>Get AI advice</strong>. Your result will appear here.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
