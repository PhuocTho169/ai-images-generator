import { AppError } from "./AppError.js"

export class BadRequestError extends AppError {
  constructor(message, details) {
    super(message, 400, "BAD_REQUEST")
    this.name = "BadRequestError"
    if (details) this.details = details
  }
}




