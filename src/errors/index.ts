import { AppError } from "./AppError";
import { BadRequestError } from "./BadRequestError";
import { ConflictError } from "./ConflictError";
import { ForbiddenError } from "./ForbiddenError";
import { InternalServerError } from "./InternalServerError";
import { NotFoundError } from "./NotFoundError";
import { UnauthorizedError } from "./UnauthorizedError";
import { ValidationError } from "./ValidationError";

export { AppError } from "./AppError";
export { NotFoundError } from "./NotFoundError";
export { UnauthorizedError } from "./UnauthorizedError";
export { ForbiddenError } from "./ForbiddenError";
export { ValidationError } from "./ValidationError";
export { ConflictError } from "./ConflictError";
export { BadRequestError } from "./BadRequestError";
export { InternalServerError } from "./InternalServerError";

/**
 * Helper function to create appropriate error based on type
 */
export const createError = (
  type: string,
  message: string,
  statusCode?: number,
  data?: Record<string, any>
): AppError => {
  switch (type.toLowerCase()) {
    case "notfound":
      return new NotFoundError(message, undefined, data);
    case "unauthorized":
      return new UnauthorizedError(message, data);
    case "forbidden":
      return new ForbiddenError(message, data);
    case "validation":
      return new ValidationError(message, undefined, data);
    case "conflict":
      return new ConflictError(message, data);
    case "badrequest":
      return new BadRequestError(message, data);
    case "internal":
      return new InternalServerError(message, data);
    default:
      return new AppError(message, statusCode || 500, data);
  }
};

/**
 * Type guard to check if error is an AppError
 */
export const isAppError = (error: any): error is AppError => {
  return error instanceof AppError || error?.isOperational === true;
};

/**
 * Error types enum for type safety
 */
export enum ErrorType {
  NOT_FOUND = "NOT_FOUND",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  VALIDATION = "VALIDATION",
  CONFLICT = "CONFLICT",
  BAD_REQUEST = "BAD_REQUEST",
  INTERNAL = "INTERNAL",
}
