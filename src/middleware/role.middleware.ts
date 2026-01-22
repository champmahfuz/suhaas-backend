import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";
import { USER_ROLES } from "../config/constants";

/**
 * Middleware to authorize users based on roles
 * @param roles Array of allowed roles
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!(req as any).user) {
      return next(new AppError("Authentication required.", 401));
    }

    // Check if user has one of the allowed roles
    if (!allowedRoles.includes((req as any).user.role)) {
      const rolesString = allowedRoles.join(", ");
      return next(
        new AppError(
          `Access denied. Required role(s): ${rolesString}. Your role: ${(req as any).user.role}`,
          403,
        ),
      );
    }

    next();
  };
};

/**
 * Specific role checkers for convenience
 */
export const requireAdmin = authorize(USER_ROLES.ADMIN);
export const requireAdminOrManager = authorize(
  USER_ROLES.ADMIN,
  USER_ROLES.MANAGER,
);
export const requireStaffOrAbove = authorize(
  USER_ROLES.ADMIN,
  USER_ROLES.MANAGER,
  USER_ROLES.STAFF,
);

/**
 * Middleware to check if user is accessing their own resource
 * @param paramName Name of the parameter containing user ID (default: 'id')
 */
export const requireOwnership = (paramName: string = "id") => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!(req as any).user) {
      return next(new AppError("Authentication required.", 401));
    }

    const resourceUserId = req.params[paramName];

    // Allow if user is admin OR if accessing own resource
    if (
      (req as any).user.role !== USER_ROLES.ADMIN &&
      (req as any).user.userId !== resourceUserId
    ) {
      return next(
        new AppError(
          "Access denied. You can only access your own resources.",
          403,
        ),
      );
    }

    next();
  };
};

/**
 * Middleware to prevent users from modifying their own role/status
 */
export const preventSelfModification = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!(req as any).user) {
    return next(new AppError("Authentication required.", 401));
  }

  const targetUserId = req.params.id;

  if ((req as any).user.userId === targetUserId) {
    const action = req.path.includes("role")
      ? "change your own role"
      : "modify your own account";
    return next(
      new AppError(
        `Cannot ${action}. Please contact another administrator.`,
        403,
      ),
    );
  }

  next();
};
