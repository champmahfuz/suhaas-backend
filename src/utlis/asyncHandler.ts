import { Request, Response, NextFunction } from "express";

/**
 * Type for async controller functions
 */
export type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<any>;

/**
 * Wrapper for async route handlers to catch errors
 * Prevents try-catch blocks in every controller
 */
export const asyncHandler = (fn: AsyncRequestHandler) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Higher-order function for creating async middleware
 */
export const asyncMiddleware = (
  fn: AsyncRequestHandler
): AsyncRequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Batch async handler for multiple middleware functions
 */
export const asyncBatchHandler = (...handlers: AsyncRequestHandler[]) => {
  return handlers.map((handler) => asyncHandler(handler));
};

/**
 * Error throwing utility for async functions
 */
export const throwError = (message: string, statusCode: number = 500) => {
  const error: any = new Error(message);
  error.statusCode = statusCode;
  throw error;
};

/**
 * Safe async execution with timeout
 */
export const withTimeout = async <T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage: string = "Operation timed out"
): Promise<T> => {
  // Use undefined initially to satisfy TypeScript
  let timeoutId: NodeJS.Timeout | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });

  try {
    // Race your promise against the timeout
    const result = await Promise.race([promise, timeoutPromise]);
    if (timeoutId) clearTimeout(timeoutId);
    return result;
  } catch (error) {
    if (timeoutId) clearTimeout(timeoutId);
    throw error;
  }
};
