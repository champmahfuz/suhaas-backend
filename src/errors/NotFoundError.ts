import { AppError } from "./AppError";

/**
 * Error for when a requested resource is not found
 */
export class NotFoundError extends AppError {
  constructor(
    resource: string = "Resource",
    identifier?: string | number,
    data?: Record<string, any>
  ) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;

    super(message, 404, data);
    this.name = "NotFoundError";
  }

  /**
   * Specific resource not found errors
   */
  static userNotFound(userId: string) {
    return new NotFoundError("User", userId);
  }

  static projectNotFound(projectId: string) {
    return new NotFoundError("Project", projectId);
  }

  static inviteNotFound(token: string) {
    return new NotFoundError("Invite", token);
  }

  static routeNotFound(method: string, url: string) {
    return new NotFoundError("Route", `${method} ${url}`);
  }
}
