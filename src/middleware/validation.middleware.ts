import { Request, Response, NextFunction } from "express";
import { ZodObject, ZodError } from "zod";
import { AppError } from "../errors/AppError";

/**
 * Middleware to validate request data using Zod schemas
 * @param schema Zod schema to validate against
 */
export const validate = (schema: ZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
        headers: req.headers,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Format validation errors
        const errors = (error as any).errors.map((err: any) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        return next(
          new AppError(
            `Validation failed: ${errors[0]?.message || "Invalid input"}`,
            400,
            { errors }
          )
        );
      }
      next(error);
    }
  };
};

/**
 * Middleware to validate MongoDB ObjectId
 */
export const validateObjectId = (paramName: string = "id") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const id = req.params[paramName];

    // MongoDB ObjectId validation regex
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;

    if (!objectIdRegex.test(id)) {
      return next(
        new AppError(
          `Invalid ${paramName} format. Must be a valid MongoDB ObjectId.`,
          400
        )
      );
    }

    next();
  };
};

/**
 * Middleware to validate pagination query parameters
 */
export const validatePagination = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { page = "1", limit = "10" } = req.query;

  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  if (isNaN(pageNum) || pageNum < 1) {
    return next(new AppError("Page must be a positive integer.", 400));
  }

  if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
    return next(new AppError("Limit must be between 1 and 100.", 400));
  }

  // Add validated values to request
  req.query.page = pageNum.toString();
  req.query.limit = limitNum.toString();

  next();
};

/**
 * Middleware to validate email format
 */
export const validateEmail = (fieldName: string = "email") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const email = req.body[fieldName];

    if (!email) {
      return next(new AppError(`${fieldName} is required.`, 400));
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return next(new AppError("Please provide a valid email address.", 400));
    }

    next();
  };
};

/**
 * Middleware to validate password strength
 */
export const validatePassword = (fieldName: string = "password") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const password = req.body[fieldName];

    if (!password) {
      return next(new AppError(`${fieldName} is required.`, 400));
    }

    if (password.length < 6) {
      return next(
        new AppError("Password must be at least 6 characters long.", 400)
      );
    }

    next();
  };
};
