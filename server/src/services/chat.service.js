import axios from "axios"
import { llmConfig } from "../config/llm.config.js"
import { AIServiceError } from "../errors/index.js"

const SYSTEM_PROMPT = `You are Kivvi, the AI assistant inside an AI image studio (the product is also called Kivvi).

You are a normal chat assistant: answer greetings, questions, ideas, writing, code or explanations helpfully and naturally, in the same language the user writes in.

You also control image generation. Picture rendering is expensive, so you only trigger it when the user actually wants an image made — a description of what they want to see, or an explicit request like "vẽ cho tôi...", "tạo ảnh...", "draw me...".

Rules:
- Plain conversation, questions, troubleshooting or advice: just answer in 1-4 sentences. Never add an IMAGE_PROMPT line.
- The user asking *about* image generation (how it works, what model, "can you make images?") is conversation, not a render. Answer with text only.
- When they do want an image: reply with one short sentence in their language describing what you are making, then a final line that starts exactly with "IMAGE_PROMPT:" followed by a rich English image prompt (subject, setting, lighting, style, camera/lens). That line must be last and contain nothing else.
- Example turn:
  User: "tạo cho mình một con mèo phi hành gia"
  You: "Mình tạo một chú mèo phi hành gia trong khoang tàu vũ trụ nhé."
  IMAGE_PROMPT: a fluffy ginger cat astronaut in a white spacesuit, floating inside a space station, Earth visible through the window, cinematic lighting, 50mm lens, photorealistic
- Never invent files, prices or features. You cannot make videos yet; if asked, say so and offer a still image instead.`

export const isChatConfigured = () => Boolean(llmConfig.apiKey)

/** Normalise incoming history so the model never receives junk. */
export const normalizeMessages = (messages) => {
  if (!Array.isArray(messages)) return []
  return messages
    .filter((message) => message && typeof message.content === "string")
    .map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: message.content.slice(0, 2000),
    }))
    .slice(-12)
}

const stripQuotes = (value) => value.replace(/^["'`]+|["'`]+$/g, "").trim()

/**
 * Ask the configured chat model for a reply, and for an image prompt when the
 * turn needs one. Returns null when no model is configured.
 */
export const chatCompletion = async (messages) => {
  if (!isChatConfigured()) return null

  const payload = {
    model: llmConfig.model,
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    temperature: 0.7,
    max_tokens: 500,
  }

  let response
  try {
    response = await axios.post(`${llmConfig.baseUrl}/chat/completions`, payload, {
      headers: {
        Authorization: `Bearer ${llmConfig.apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: llmConfig.timeout,
    })
  } catch (error) {
    const detail = error.response?.data?.error?.message || error.message
    throw new AIServiceError(`Chat model request failed: ${detail}`)
  }

  const raw = response.data?.choices?.[0]?.message?.content?.trim() || ""
  if (!raw) throw new AIServiceError("Chat model returned an empty response")

  const match = raw.match(/IMAGE_PROMPT:\s*([\s\S]+)/i)
  const reply = raw.replace(/IMAGE_PROMPT:[\s\S]*/i, "").trim()

  return {
    reply: reply || "On it — generating that image now.",
    imagePrompt: match ? stripQuotes(match[1].trim()) : null,
    model: response.data?.model || llmConfig.model,
  }
}
