import { ObjectId } from "mongodb";
import { USER_ROLES, USER_STATUS, PROJECT_STATUS } from "../config/constants";

/**
 * Validation utility functions
 */
export class ValidationUtil {
  /**
   * Validate MongoDB ObjectId
   */
  public static isValidObjectId(id: string): boolean {
    if (!id) return false;

    try {
      return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
    } catch {
      return false;
    }
  }

  /**
   * Validate email format
   */
  public static isValidEmail(email: string): boolean {
    if (!email) return false;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  }

  /**
   * Validate user role
   */
  public static isValidUserRole(role: string): boolean {
    return Object.values(USER_ROLES).includes(role as any);
  }

  /**
   * Validate user status
   */
  public static isValidUserStatus(status: string): boolean {
    return Object.values(USER_STATUS).includes(status as any);
  }

  /**
   * Validate project status
   */
  public static isValidProjectStatus(status: string): boolean {
    return Object.values(PROJECT_STATUS).includes(status as any);
  }

  /**
   * Validate string is not empty
   */
  public static isNotEmptyString(value: string, trim: boolean = true): boolean {
    if (typeof value !== "string") return false;

    const processedValue = trim ? value.trim() : value;
    return processedValue.length > 0;
  }

  /**
   * Validate minimum length
   */
  public static hasMinLength(value: string, minLength: number): boolean {
    if (!value) return false;
    return value.length >= minLength;
  }

  /**
   * Validate maximum length
   */
  public static hasMaxLength(value: string, maxLength: number): boolean {
    if (!value) return false;
    return value.length <= maxLength;
  }

  /**
   * Validate number is within range
   */
  public static isInRange(
    value: number,
    min: number,
    max: number,
    inclusive: boolean = true
  ): boolean {
    if (typeof value !== "number" || isNaN(value)) return false;

    if (inclusive) {
      return value >= min && value <= max;
    }
    return value > min && value < max;
  }

  /**
   * Validate date is in the future
   */
  public static isFutureDate(date: Date): boolean {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      return false;
    }

    return date.getTime() > Date.now();
  }

  /**
   * Validate date is in the past
   */
  public static isPastDate(date: Date): boolean {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      return false;
    }

    return date.getTime() < Date.now();
  }

  /**
   * Validate pagination parameters
   */
  public static validatePagination(
    page: number,
    limit: number,
    maxLimit: number = 100
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!Number.isInteger(page) || page < 1) {
      errors.push("Page must be a positive integer");
    }

    if (!Number.isInteger(limit) || limit < 1) {
      errors.push("Limit must be a positive integer");
    } else if (limit > maxLimit) {
      errors.push(`Limit cannot exceed ${maxLimit}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Sanitize string (basic XSS protection)
   */
  public static sanitizeString(input: string): string {
    if (typeof input !== "string") return input;

    return input
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;")
      .trim();
  }

  /**
   * Validate password strength
   */
  public static validatePasswordStrength(
    password: string,
    options: {
      minLength?: number;
      requireUppercase?: boolean;
      requireLowercase?: boolean;
      requireNumbers?: boolean;
      requireSpecialChars?: boolean;
    } = {}
  ): { isValid: boolean; errors: string[] } {
    const {
      minLength = 6,
      requireUppercase = false,
      requireLowercase = false,
      requireNumbers = false,
      requireSpecialChars = false,
    } = options;

    const errors: string[] = [];

    if (!password || password.length < minLength) {
      errors.push(`Password must be at least ${minLength} characters long`);
    }

    if (requireUppercase && !/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }

    if (requireLowercase && !/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }

    if (requireNumbers && !/\d/.test(password)) {
      errors.push("Password must contain at least one number");
    }

    if (requireSpecialChars && !/[^A-Za-z0-9]/.test(password)) {
      errors.push("Password must contain at least one special character");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Convenience exports
export const isValidObjectId = ValidationUtil.isValidObjectId;
export const isValidEmail = ValidationUtil.isValidEmail;
export const isValidUserRole = ValidationUtil.isValidUserRole;
export const sanitizeString = ValidationUtil.sanitizeString;

export default ValidationUtil;
