import React from "react";

const UPPER_TYPES = ["T-shirt", "Shirt", "Polo", "Kurta", "Hoodie", "Sweater", "Blazer", "Jacket", "Tank top", "Blouse", "Other"];
const LOWER_TYPES = ["Jeans", "Chinos", "Trousers", "Shorts", "Joggers", "Cargo pants", "Skirt", "Leggings", "Palazzo", "Other"];
const FOOT_TYPES = ["Sneakers", "Formal shoes", "Loafers", "Sandals", "Slides", "Boots", "Sports shoes", "Heels", "Flats", "Other"];
const FITS = ["Slim", "Regular", "Relaxed", "Oversized"];
const MATERIALS = ["Cotton", "Linen", "Denim", "Wool", "Polyester", "Leather", "Knit", "Other"];
const OCCASIONS = ["Casual outing", "Office / Work", "Party", "Wedding / Festive", "Date night", "College", "Gym / Sports", "Travel"];
const WEATHER = ["Hot", "Warm", "Mild", "Cool", "Cold", "Rainy"];
const STYLES = ["Minimal", "Streetwear", "Classic", "Ethnic", "Sporty", "Smart casual", "Trendy"];
const GENDERS = ["Men", "Women", "Unisex / Any"];

function Select({ label, value, onChange, options, placeholder = "Select" }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Text({ label, value, onChange, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="text" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export default function OutfitForm({ form, setForm, onSubmit, loading, onReset }) {
  const setPiece = (piece, key) => (val) => setForm((f) => ({ ...f, [piece]: { ...f[piece], [key]: val } }));
  const setTop = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <fieldset className="card">
        <legend>
          <span className="emoji">👕</span> Upper body
        </legend>
        <div className="grid">
          <Select label="Type" value={form.upperBody.type} onChange={setPiece("upperBody", "type")} options={UPPER_TYPES} />
          <Text label="Color" value={form.upperBody.color} onChange={setPiece("upperBody", "color")} placeholder="e.g. navy blue" />
          <Select label="Fit" value={form.upperBody.fit} onChange={setPiece("upperBody", "fit")} options={FITS} />
          <Select label="Material" value={form.upperBody.material} onChange={setPiece("upperBody", "material")} options={MATERIALS} />
        </div>
      </fieldset>

      <fieldset className="card">
        <legend>
          <span className="emoji">👖</span> Lower body
        </legend>
        <div className="grid">
          <Select label="Type" value={form.lowerBody.type} onChange={setPiece("lowerBody", "type")} options={LOWER_TYPES} />
          <Text label="Color" value={form.lowerBody.color} onChange={setPiece("lowerBody", "color")} placeholder="e.g. beige" />
          <Select label="Fit" value={form.lowerBody.fit} onChange={setPiece("lowerBody", "fit")} options={FITS} />
          <Select label="Material" value={form.lowerBody.material} onChange={setPiece("lowerBody", "material")} options={MATERIALS} />
        </div>
      </fieldset>

      <fieldset className="card">
        <legend>
          <span className="emoji">👟</span> Footwear
        </legend>
        <div className="grid">
          <Select label="Type" value={form.footwear.type} onChange={setPiece("footwear", "type")} options={FOOT_TYPES} />
          <Text label="Color" value={form.footwear.color} onChange={setPiece("footwear", "color")} placeholder="e.g. white" />
        </div>
      </fieldset>

      <fieldset className="card">
        <legend>
          <span className="emoji">🎯</span> Context
        </legend>
        <div className="grid">
          <Select label="Occasion" value={form.occasion} onChange={setTop("occasion")} options={OCCASIONS} />
          <Select label="Weather" value={form.weather} onChange={setTop("weather")} options={WEATHER} />
          <Select label="Style for" value={form.gender} onChange={setTop("gender")} options={GENDERS} />
          <Select label="Preferred style" value={form.style} onChange={setTop("style")} options={STYLES} />
        </div>
        <label className="field full">
          <span>Extra notes (optional)</span>
          <textarea
            rows={3}
            value={form.notes}
            placeholder="e.g. I'm tall, want something comfortable for a long day..."
            onChange={(e) => setTop("notes")(e.target.value)}
          />
        </label>
      </fieldset>

      <div className="actions">
        <button type="button" className="btn ghost" onClick={onReset} disabled={loading}>
          Reset
        </button>
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? "Styling your outfit…" : "✨ Get AI advice"}
        </button>
      </div>
    </form>
  );
}
