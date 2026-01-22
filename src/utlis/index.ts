// Logger
export { log, LogLevel } from "./logger";
export type { Logger } from "winston";

// Password utilities
export {
  PasswordUtil,
  hashPassword,
  comparePassword,
  validatePassword,
  generateRandomPassword,
} from "./bcrypt";

// JWT utilities
export { JwtUtil, generateToken, verifyToken, extractToken } from "./jwt";
export type { JwtPayload } from "../types/app.types";

// Email utilities
export {
  //   EmailUtil,
  sendEmail,
  sendInvitation,
  sendWelcomeEmail,
  sendPasswordReset,
} from "./email";
export type { EmailOptions } from "./email";

// Async handler
export {
  asyncHandler,
  asyncMiddleware,
  asyncBatchHandler,
  throwError,
  withTimeout,
} from "./asyncHandler";
export type { AsyncRequestHandler } from "./asyncHandler";

// Validation utilities
export {
  //   ValidationUtil,
  isValidObjectId,
  isValidEmail,
  isValidUserRole,
  sanitizeString,
} from "./validation";

// API response utilities
export {
  ApiResponseUtil,
  sendSuccess,
  sendError,
  sendPaginated,
  sendCreated,
  sendUpdated,
  sendDeleted,
  sendNotFound,
  sendValidationError,
  sendUnauthorized,
  sendForbidden,
} from "./apiResponse";
export type { ApiResponse } from "./apiResponse";

// Helper functions
export * from "./helpers";

// Default exports
export { default as LoggerUtil } from "./logger";
// export { default as PasswordUtil } from "./bcrypt";
// export { default as JwtUtil } from "./jwt";
export { default as EmailUtil } from "./email";
// export { default as AsyncUtil } from "./asyncHandler";
export { default as ValidationUtil } from "./validation";
export { default as ResponseUtil } from "./apiResponse";
