export const appConfig = {
  // App name and version
  name: "AI Images Generator",
  version: "1.0",

  // API versioning
  apiVersion: "v1",

  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
  },

  // File upload limits (in MB)
  maxFileSize: 10,

  // Allowed image formats
  allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],

  // Generation settings
  generation: {
    defaultSteps: 20,
    defaultCfgScale: 7.0,
    defaultWidth: 512,
    defaultHeight: 512,
    defaultBatchSize: 1,
  },
}
