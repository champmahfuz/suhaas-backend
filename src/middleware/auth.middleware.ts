import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { jwtConfig } from "../config/jwt";
import { AppError } from "../errors/AppError";
import { User } from "../models/User.model";
import { JwtPayload } from "../types/app.types";

/**
 * Middleware to authenticate user using JWT token
 * Adds user object to request if authenticated
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from Authorization header
    const authHeader = req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Access denied. No token provided.", 401);
    }

    const token = authHeader.replace("Bearer ", "");

    if (!token) {
      throw new AppError("Access denied. No token provided.", 401);
    }

    // Verify token
    const decoded = jwt.verify(token, jwtConfig.secret) as JwtPayload;

    // Check if user still exists and is active
    const user = await User.findById(decoded.userId).select("+password");

    if (!user) {
      throw new AppError("User not found. Please login again.", 401);
    }

    if (user.status !== "ACTIVE") {
      throw new AppError(
        "Your account has been deactivated. Contact administrator.",
        403
      );
    }

    // Attach user to request object
    (req as any).user = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError("Invalid or expired token. Please login again.", 401));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError("Token has expired. Please login again.", 401));
    } else {
      next(error);
    }
  }
};

/**
 * Optional authentication - doesn't throw error if no token
 * Useful for optional protected routes
 */
export const optionalAuthenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.header("Authorization");

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.replace("Bearer ", "");

      if (token) {
        const decoded = jwt.verify(token, jwtConfig.secret) as JwtPayload;
        const user = await User.findById(decoded.userId);

        if (user && user.status === "ACTIVE") {
          (req as any).user = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
          };
        }
      }
    }

    next();
  } catch (error) {
    // Silently fail for optional authentication
    next();
  }
};

/**
 * Middleware to check if user is authenticated
 * Returns 401 if not authenticated
 */
export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!(req as any).user) {
    return next(
      new AppError("Authentication required to access this resource.", 401)
    );
  }
  next();
};
