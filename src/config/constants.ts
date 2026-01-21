// User roles as per requirements
export const USER_ROLES = {
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  STAFF: "STAFF",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

// User status
export const USER_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

// Project status
export const PROJECT_STATUS = {
  ACTIVE: "ACTIVE",
  ARCHIVED: "ARCHIVED",
  DELETED: "DELETED",
} as const;

export type ProjectStatus =
  (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS];

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Error messages
export const ERROR_MESSAGES = {
  // Authentication
  INVALID_CREDENTIALS: "Invalid email or password",
  ACCESS_DENIED: "Access denied",
  INVALID_TOKEN: "Invalid token",
  TOKEN_EXPIRED: "Token has expired",
  UNAUTHORIZED: "Unauthorized access",

  // User
  USER_NOT_FOUND: "User not found",
  USER_DEACTIVATED: "User account is deactivated",
  EMAIL_EXISTS: "User with this email already exists",

  // Invite
  INVITE_NOT_FOUND: "Invite not found",
  INVITE_EXPIRED: "Invite has expired",
  INVITE_USED: "Invite has already been used",

  // Project
  PROJECT_NOT_FOUND: "Project not found",
  PROJECT_DELETED: "Project has been deleted",

  // Validation
  VALIDATION_ERROR: "Validation failed",
  REQUIRED_FIELD: "This field is required",
  INVALID_EMAIL: "Please enter a valid email",
  PASSWORD_TOO_SHORT: "Password must be at least 6 characters",
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: "Login successful",
  REGISTER_SUCCESS: "Registration successful",
  INVITE_SENT: "Invite sent successfully",
  USER_UPDATED: "User updated successfully",
  PROJECT_CREATED: "Project created successfully",
  PROJECT_UPDATED: "Project updated successfully",
  PROJECT_DELETED: "Project deleted successfully",
} as const;

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

// Export all constants
export const CONSTANTS = {
  USER_ROLES,
  USER_STATUS,
  PROJECT_STATUS,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  PAGINATION,
} as const;
