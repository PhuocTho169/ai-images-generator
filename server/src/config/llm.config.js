import "dotenv/config"

/**
 * Chat model configuration — Gemini.
 *
 * The studio assistant talks to Gemini through its OpenAI-compatible
 * chat-completions endpoint, so no extra SDK is needed:
 *   POST https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
 *
 * GEMINI_API_KEY is the only required value (get one at
 * https://aistudio.google.com/apikey). When it is empty the studio falls back
 * to its built-in keyword routing, so the app keeps working without a key.
 *
 * LLM_* names are still accepted as aliases for other OpenAI-compatible
 * providers; the GEMINI_* names win when both are set.
 */
const pick = (...values) => values.map((v) => (v || "").trim()).find(Boolean) || ""

export const llmConfig = {
  apiKey: pick(process.env.GEMINI_API_KEY, process.env.LLM_API_KEY),
  baseUrl: pick(
    process.env.GEMINI_BASE_URL,
    process.env.LLM_BASE_URL,
    "https://generativelanguage.googleapis.com/v1beta/openai",
  ).replace(/\/+$/, ""),
  model: pick(process.env.GEMINI_MODEL, process.env.LLM_MODEL, "gemini-3.5-flash-lite"),
  timeout: parseInt(process.env.LLM_API_TIMEOUT || "45000", 10),
}
