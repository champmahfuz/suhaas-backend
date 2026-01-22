import { AppError } from "./AppError";

/**
 * Generic bad request error
 */
export class BadRequestError extends AppError {
  constructor(message: string = "Bad request", data?: Record<string, any>) {
    super(message, 400, data);
    this.name = "BadRequestError";
  }

  /**
   * Specific bad request errors
   */
  static invalidRequestData() {
    return new BadRequestError("Invalid request data");
  }

  static missingRequiredField(field: string) {
    return new BadRequestError(`Missing required field: ${field}`);
  }

  static invalidFileType(allowedTypes: string[]) {
    return new BadRequestError(
      `Invalid file type. Allowed types: ${allowedTypes.join(", ")}`
    );
  }

  static fileTooLarge(maxSize: string) {
    return new BadRequestError(`File size exceeds the limit of ${maxSize}`);
  }

  static invalidPagination() {
    return new BadRequestError("Invalid pagination parameters");
  }
}
