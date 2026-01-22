import { AppError } from "./AppError";
import { USER_ROLES } from "../config/constants";

/**
 * Error for authorization failures (authenticated but not enough permissions)
 */
export class ForbiddenError extends AppError {
  constructor(message: string = "Access denied", data?: Record<string, any>) {
    super(message, 403, data);
    this.name = "ForbiddenError";
  }

  /**
   * Specific forbidden errors
   */
  static insufficientPermissions(requiredRoles: string[], userRole?: string) {
    const rolesString = requiredRoles.join(" or ");
    const message = userRole
      ? `Access denied. Required role(s): ${rolesString}. Your role: ${userRole}`
      : `Access denied. Required role(s): ${rolesString}`;

    return new ForbiddenError(message, { requiredRoles, userRole });
  }

  static adminOnly() {
    return new ForbiddenError("This action requires ADMIN privileges");
  }

  static notOwner() {
    return new ForbiddenError("You can only access your own resources");
  }

  static selfModification(action: string = "modify") {
    return new ForbiddenError(
      `Cannot ${action} your own account. Contact another administrator.`
    );
  }

  static userDeactivated() {
    return new ForbiddenError("Cannot perform action on deactivated user");
  }
}
