import { AppError } from "./AppError";

/**
 * Error for conflict situations (duplicate resources, etc.)
 */
export class ConflictError extends AppError {
  constructor(
    message: string = "Conflict occurred",
    data?: Record<string, any>
  ) {
    super(message, 409, data);
    this.name = "ConflictError";
  }

  /**
   * Specific conflict errors
   */
  static duplicateEmail(email: string) {
    return new ConflictError(`User with email '${email}' already exists`, {
      email,
    });
  }

  static inviteAlreadySent(email: string) {
    return new ConflictError(`Invite has already been sent to '${email}'`, {
      email,
    });
  }

  static inviteAlreadyUsed() {
    return new ConflictError("Invite has already been used");
  }

  static resourceInUse(resource: string) {
    return new ConflictError(
      `${resource} is currently in use and cannot be modified`
    );
  }
}
