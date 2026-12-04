import dotenv from "dotenv"

dotenv.config()

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "5000", 10),
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  CLIENT_URL: process.env.CLIENT_URL,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  COMFYUI_BASE_URL: process.env.COMFYUI_BASE_URL,
  COMFYUI_API_TIMEOUT: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
  IMAGE_STORAGE_PATH: process.env.IMAGE_STORAGE_PATH || "./storage/images",
}

export default env








