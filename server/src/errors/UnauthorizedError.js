import { AppError } from "./AppError.js"

export class UnauthorizedError extends AppError {
  constructor(message) {
    super(message, 401, "UNAUTHORIZED")
    this.name = "UnauthorizedError"
  }
}




