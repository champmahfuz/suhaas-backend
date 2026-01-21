/**
 * Base AppError class for all custom errors in the application
 * Extends the native Error class with additional properties
 */
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public data?: Record<string, any>;
  public timestamp: Date;

  constructor(
    message: string,
    statusCode: number = 500,
    data?: Record<string, any>
  ) {
    super(message);

    // Set the prototype explicitly for proper instanceof checks
    Object.setPrototypeOf(this, AppError.prototype);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true; // Mark as operational error (not programming error)
    this.data = data;
    this.timestamp = new Date();

    // Capture stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /**
   * Serialize error for API response
   */
  public serialize(): {
    success: boolean;
    message: string;
    statusCode: number;
    timestamp: Date;
    data?: Record<string, any>;
  } {
    return {
      success: false,
      message: this.message,
      statusCode: this.statusCode,
      timestamp: this.timestamp,
      ...(this.data && { data: this.data }),
    };
  }

  /**
   * Create a new AppError from an existing error
   */
  public static fromError(error: Error, statusCode: number = 500): AppError {
    return new AppError(error.message, statusCode);
  }
}
