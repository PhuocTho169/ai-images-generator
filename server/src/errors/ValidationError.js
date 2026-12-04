import { AppError } from "./AppError.js"

export class ValidationError extends AppError {
  constructor(message, details) {
    super(message, 422, "VALIDATION_ERROR")
    this.name = "ValidationError"
    if (details) this.details = details
  }
}




