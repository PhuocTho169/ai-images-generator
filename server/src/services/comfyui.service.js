import axios from "axios"

/**
 * ComfyUI service class for interacting with ComfyUI API
 */
export class ComfyUIService {
  /**
   * The base URL for the ComfyUI instance
   * @type {string}
   */
  baseUrl
  /**
   * The timeout for API requests in milliseconds
   * @type {number}
   */
  timeout
  /**
   * The Axios instance for making requests
   * @type {object}
   */
  client

  /**
   * Create a new ComfyUI service instance
   * @param {string} baseUrl - The base URL for ComfyUI (trailing slash will be removed)
   * @param {number} [timeout=120000] - Request timeout in milliseconds
   */
  constructor(baseUrl, timeout = 120000) {
    this.baseUrl = baseUrl.replace(/\/$/, "") // Remove trailing slash
    this.timeout = timeout

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout,
      headers: {
        "Content-Type": "application/json",
      },
    })
  }

  /**
   * Check ComfyUI availability
   * @returns {Promise<boolean>} True if ComfyUI is reachable, false otherwise
   */
  async checkAvailability() {
    try {
      await this.client.get("/system_stats")
      return true
    } catch (error) {
      return false
    }
  }

  /**
   * Submit a workflow for generation
   * @param {object} workflow - The workflow JSON object
   * @returns {Promise<object>} The prompt ID info from ComfyUI
   */
  async submitPrompt(workflow) {
    const response = await this.client.post("/prompt", {
      prompt: workflow,
    })

    return {
      promptId: response.data.prompt_id,
    }
  }

  /**
   * Get generation status from history
   * @param {string} promptId - The prompt ID
   * @returns {Promise<object>} The history response data
   */
  async getHistory(promptId) {
    const response = await this.client.get(`/history/${promptId}`)
    return response.data
  }

  /**
   * Get queue status
   * @returns {Promise<object>} The queue response data
   */
  async getQueue() {
    const response = await this.client.get("/queue")
    return response.data
  }

  /**
   * Interrupt/stop generation
   * @returns {Promise<void>}
   */
  async interrupt() {
    await this.client.post("/interrupt", {})
  }

  /**
   * Get system stats
   * @returns {Promise<object>} The system stats response data
   */
  async getSystemStats() {
    const response = await this.client.get("/system_stats")
    return response.data
  }

  /**
   * Get generated image (view endpoint)
   * @param {string} uuid - The image UUID
   * @returns {Promise<object>} The view response data
   */
  async getView(uuid) {
    const response = await this.client.get(`/view/${uuid}`)
    return response.data
  }

  /**
   * Check if the service is reachable
   * @returns {Promise<object>} Health check result
   */
  async healthCheck() {
    const available = await this.checkAvailability()
    return {
      available,
      message: available ? "ComfyUI is reachable" : "ComfyUI is unavailable",
    }
  }
}

// Export a convenience function to create a ComfyUI service instance
/**
 * Create a ComfyUI service instance
 * @param {string} baseUrl - The base URL for ComfyUI
 * @param {number} [timeout=120000] - Request timeout in milliseconds
 * @returns {ComfyUIService} A new ComfyUI service instance
 */
export const createComfyUIService = (baseUrl, timeout = 120000) => {
  return new ComfyUIService(baseUrl, timeout)
}
