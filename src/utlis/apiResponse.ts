import { Response } from "express";

/**
 * Standard API response interface
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    pages?: number;
    [key: string]: any;
  };
  errors?: Array<{
    field: string;
    message: string;
  }>;
  timestamp: string;
}

/**
 * API response utility
 */
export class ApiResponseUtil {
  /**
   * Send success response
   */
  public static sendSuccess<T>(
    res: Response,
    data?: T,
    message: string = "Success",
    statusCode: number = 200,
    meta?: any
  ): Response {
    const response: ApiResponse<T> = {
      success: true,
      message,
      data,
      meta,
      timestamp: new Date().toISOString(),
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send error response
   */
  public static sendError(
    res: Response,
    message: string = "An error occurred",
    statusCode: number = 500,
    errors?: Array<{ field: string; message: string }>
  ): Response {
    const response: ApiResponse = {
      success: false,
      message,
      errors,
      timestamp: new Date().toISOString(),
    };

    return res.status(statusCode).json(response);
  }

  /**
   * Send paginated response
   */
  public static sendPaginated<T>(
    res: Response,
    data: T[],
    total: number,
    page: number = 1,
    limit: number = 10,
    message: string = "Data retrieved successfully"
  ): Response {
    const pages = Math.ceil(total / limit);

    const response: ApiResponse<T[]> = {
      success: true,
      message,
      data,
      meta: {
        page,
        limit,
        total,
        pages,
      },
      timestamp: new Date().toISOString(),
    };

    return res.status(200).json(response);
  }

  /**
   * Send created response
   */
  public static sendCreated<T>(
    res: Response,
    data: T,
    message: string = "Resource created successfully"
  ): Response {
    return this.sendSuccess(res, data, message, 201);
  }

  /**
   * Send updated response
   */
  public static sendUpdated<T>(
    res: Response,
    data: T,
    message: string = "Resource updated successfully"
  ): Response {
    return this.sendSuccess(res, data, message, 200);
  }

  /**
   * Send deleted response
   */
  public static sendDeleted(
    res: Response,
    message: string = "Resource deleted successfully"
  ): Response {
    return this.sendSuccess(res, undefined, message, 200);
  }

  /**
   * Send not found response
   */
  public static sendNotFound(
    res: Response,
    message: string = "Resource not found"
  ): Response {
    return this.sendError(res, message, 404);
  }

  /**
   * Send validation error response
   */
  public static sendValidationError(
    res: Response,
    errors: Array<{ field: string; message: string }>,
    message: string = "Validation failed"
  ): Response {
    return this.sendError(res, message, 400, errors);
  }

  /**
   * Send unauthorized response
   */
  public static sendUnauthorized(
    res: Response,
    message: string = "Unauthorized access"
  ): Response {
    return this.sendError(res, message, 401);
  }

  /**
   * Send forbidden response
   */
  public static sendForbidden(
    res: Response,
    message: string = "Access forbidden"
  ): Response {
    return this.sendError(res, message, 403);
  }

  /**
   * Send conflict response
   */
  public static sendConflict(
    res: Response,
    message: string = "Conflict occurred"
  ): Response {
    return this.sendError(res, message, 409);
  }

  /**
   * Send too many requests response
   */
  public static sendTooManyRequests(
    res: Response,
    message: string = "Too many requests"
  ): Response {
    return this.sendError(res, message, 429);
  }
}

// Convenience exports
export const sendSuccess = ApiResponseUtil.sendSuccess;
export const sendError = ApiResponseUtil.sendError;
export const sendPaginated = ApiResponseUtil.sendPaginated;
export const sendCreated = ApiResponseUtil.sendCreated;
export const sendUpdated = ApiResponseUtil.sendUpdated;
export const sendDeleted = ApiResponseUtil.sendDeleted;
export const sendNotFound = ApiResponseUtil.sendNotFound;
export const sendValidationError = ApiResponseUtil.sendValidationError;
export const sendUnauthorized = ApiResponseUtil.sendUnauthorized;
export const sendForbidden = ApiResponseUtil.sendForbidden;

export default ApiResponseUtil;
