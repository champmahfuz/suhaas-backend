import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";
import { isProduction } from "../config";
import { CONSTANTS } from "../config/constants";

/**
 * Global error handling middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("🔴 Error:", {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  // Handle AppError (our custom errors)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.data && { data: err.data }),
      ...(!isProduction && { stack: err.stack }),
    });
  }

  // Handle Mongoose duplicate key error
  if ((err as any).code === 11000) {
    const field = Object.keys((err as any).keyPattern)[0];
    return res.status(CONSTANTS.HTTP_STATUS.CONFLICT).json({
      success: false,
      message: `${field} already exists. Please use a different value.`,
    });
  }

  // Handle Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values((err as any).errors).map(
      (val: any) => val.message
    );
    return res.status(CONSTANTS.HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `Validation error: ${messages.join(", ")}`,
    });
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(CONSTANTS.HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `Invalid ${(err as any).path}: ${(err as any).value}`,
    });
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(CONSTANTS.HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: "Invalid token. Please login again.",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(CONSTANTS.HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: "Token has expired. Please login again.",
    });
  }

  // Default error
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: isProduction
      ? "Internal server error. Please try again later."
      : err.message,
    ...(!isProduction && { stack: err.stack }),
  });
};

/**
 * 404 Not Found middleware
 */
export const notFound = (req: Request, res: Response, next: NextFunction) => {
  const error = new AppError(
    `Route ${req.method} ${req.originalUrl} not found`,
    404
  );
  next(error);
};
