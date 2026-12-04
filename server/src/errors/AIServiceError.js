import { AppError } from "./AppError.js"

export class AIServiceError extends AppError {
  constructor(message) {
    super(message, 503, "AI_SERVICE_UNAVAILABLE")
    this.name = "AIServiceError"
  }
}




