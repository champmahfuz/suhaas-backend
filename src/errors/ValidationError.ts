import { AppError } from "./AppError";
import { ZodError } from "zod";

/**
 * Error for validation failures
 */
export class ValidationError extends AppError {
  public errors: Array<{ field: string; message: string }>;

  constructor(
    message: string = "Validation failed",
    errors: Array<{ field: string; message: string }> = [],
    data?: Record<string, any>
  ) {
    super(message, 400, data);
    this.name = "ValidationError";
    this.errors = errors;
  }

  /**
   * Create ValidationError from ZodError
   */
  static fromZodError(zodError: ZodError): ValidationError {
    const errors = zodError.issues.map((error) => ({
      field: error.path.join("."),
      message: error.message,
    }));

    return new ValidationError(
      `Validation failed: ${errors[0]?.message || "Invalid input"}`,
      errors
    );
  }

  /**
   * Create ValidationError for a specific field
   */
  static fieldError(field: string, message: string): ValidationError {
    return new ValidationError(message, [{ field, message }]);
  }

  /**
   * Specific validation errors
   */
  static invalidEmail() {
    return new ValidationError("Please provide a valid email address");
  }

  static passwordTooShort(minLength: number = 6) {
    return new ValidationError(
      `Password must be at least ${minLength} characters`
    );
  }

  static invalidObjectId(field: string = "id") {
    return new ValidationError(
      `Invalid ${field} format. Must be a valid MongoDB ObjectId.`
    );
  }

  static duplicateField(field: string, value: string) {
    return new ValidationError(
      `${field} '${value}' already exists. Please use a different value.`
    );
  }
}
