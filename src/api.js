// All calls go to our Node proxy (/api), which forwards to the open-source LLM.
// Your API key never reaches the browser.

export async function getOutfitAdvice(formData) {
  const res = await fetch("/api/outfit-advice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export async function checkHealth() {
  const res = await fetch("/api/health");
  if (!res.ok) throw new Error("Server not reachable");
  return res.json();
}
