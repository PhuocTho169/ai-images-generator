import fs from "fs/promises"
import path from "path"
import crypto from "crypto"
import axios from "axios"

const EXT_BY_MIME = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
}

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
}

export const storageRoot = () =>
  path.resolve(process.env.IMAGE_STORAGE_PATH || "./storage/images")

export const ensureStorage = async () => {
  await fs.mkdir(storageRoot(), { recursive: true })
}

const safeKey = (key) => path.basename(String(key || ""))

export const mimeFromKey = (key) =>
  MIME_BY_EXT[path.extname(safeKey(key)).toLowerCase()] || "image/png"

export const saveBuffer = async (buffer, { mime, filename } = {}) => {
  await ensureStorage()
  const ext =
    EXT_BY_MIME[mime] ||
    path.extname(String(filename || "")).toLowerCase() ||
    ".png"
  const key = `${crypto.randomUUID()}${ext}`
  await fs.writeFile(path.join(storageRoot(), key), buffer)
  return key
}

export const readStoredImage = async (key) => {
  const filename = safeKey(key)
  if (!filename) return null
  return fs.readFile(path.join(storageRoot(), filename))
}

export const deleteStoredImage = async (key) => {
  const filename = safeKey(key)
  if (!filename) return
  try {
    await fs.unlink(path.join(storageRoot(), filename))
  } catch {
    // Missing files are fine; the DB row is the source of truth.
  }
}

// Download a ComfyUI (or legacy remote) image into local storage so it
// survives Colab/tunnel restarts.
export const downloadToStorage = async (url, { filename } = {}) => {
  const response = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: parseInt(process.env.COMFYUI_API_TIMEOUT || "120000", 10),
    maxContentLength: 100 * 1024 * 1024,
  })

  const mime = response.headers["content-type"] || "image/png"
  const buffer = Buffer.from(response.data)
  const key = await saveBuffer(buffer, { mime, filename })

  return { key, mime, buffer }
}
