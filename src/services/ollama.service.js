const { OLLAMA_BASE_URL, OLLAMA_MODEL, OLLAMA_TIMEOUT_MS } = require("../config");

async function ollamaChat({ system, prompt, temperature = 0.1 }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
        options: { temperature }
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      const body = await response.text();
      const error = new Error(`Ollama returned ${response.status}: ${body}`);
      error.status = 502;
      throw error;
    }
    const data = await response.json();
    return data.message?.content?.trim() || "";
  } finally {
    clearTimeout(timer);
  }
}

async function checkOllama() {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
    const data = await response.json();
    return { connected: true, model: OLLAMA_MODEL, availableModels: (data.models || []).map(x => x.name) };
  } catch (error) {
    return { connected: false, model: OLLAMA_MODEL, message: "Start Ollama and pull the configured model." };
  }
}
module.exports = { ollamaChat, checkOllama };