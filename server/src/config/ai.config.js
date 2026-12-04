export const aiConfig = {
  // ComfyUI API configuration
  comfyuiBaseUrl: process.env.COMFYUI_BASE_URL || "",
  apiTimeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),

  // Generation defaults
  defaultSteps: 20,
  defaultCfgScale: 7.0,
  defaultWidth: 512,
  defaultHeight: 512,
  defaultBatchSize: 1,

  // Model architectures
  architectures: ["FLUX", "SD15", "SDXL"],

  // Timeout in milliseconds for generation
  generationTimeout: 300000, // 5 minutes

  // Retry configuration
  maxRetries: 3,
  retryDelay: 5000, // 5 seconds
}
