module.exports = {
  PORT: Number(process.env.PORT || 5000),
  OLLAMA_BASE_URL: (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, ""),
  OLLAMA_MODEL: process.env.OLLAMA_MODEL || "qwen2.5:0.5b",
  OLLAMA_TIMEOUT_MS: Number(process.env.OLLAMA_TIMEOUT_MS || 90000),
  RETRIEVAL_MIN_SCORE: Number(process.env.RETRIEVAL_MIN_SCORE || 0.08),
  MAX_CONTEXT_CHUNKS: Number(process.env.MAX_CONTEXT_CHUNKS || 4)
};