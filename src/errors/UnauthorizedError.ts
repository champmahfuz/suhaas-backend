import { AppError } from "./AppError";

/**
 * Error for authentication failures
 */
export class UnauthorizedError extends AppError {
  constructor(
    message: string = "Authentication required",
    data?: Record<string, any>
  ) {
    super(message, 401, data);
    this.name = "UnauthorizedError";
  }

  /**
   * Specific unauthorized errors
   */
  static invalidCredentials() {
    return new UnauthorizedError("Invalid email or password");
  }

  static invalidToken() {
    return new UnauthorizedError("Invalid or malformed token");
  }

  static tokenExpired() {
    return new UnauthorizedError("Token has expired");
  }

  static noTokenProvided() {
    return new UnauthorizedError("No authentication token provided");
  }

  static accountDeactivated() {
    return new UnauthorizedError("Account has been deactivated");
  }
}
