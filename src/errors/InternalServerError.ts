import { AppError } from "./AppError";

/**
 * Error for internal server issues
 */
export class InternalServerError extends AppError {
  constructor(
    message: string = "Internal server error",
    data?: Record<string, any>
  ) {
    super(message, 500, data);
    this.name = "InternalServerError";
    this.isOperational = false; // Mark as non-operational (programming error)
  }

  /**
   * Specific internal errors
   */
  static databaseError(operation: string, error?: Error) {
    return new InternalServerError(`Database error during ${operation}`, {
      originalError: error?.message,
    });
  }

  static emailServiceError() {
    return new InternalServerError(
      "Failed to send email. Please try again later."
    );
  }

  static externalServiceError(service: string) {
    return new InternalServerError(
      `Error connecting to ${service}. Please try again later.`
    );
  }

  static unknownError() {
    return new InternalServerError("An unexpected error occurred");
  }
}
