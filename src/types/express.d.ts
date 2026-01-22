import { JwtPayload } from "./app.types";

/**
 * Extend Express Request type to include user property
 */
declare global {
  namespace Express {
    interface Request {
      /**
       * Authenticated user information from JWT token
       */
      user?: JwtPayload;

      /**
       * Request ID for tracking
       */
      requestId?: string;

      /**
       * Request start time for performance tracking
       */
      startTime?: number;
    }
  }
}

/**
 * Extended Request interface with additional properties
 */
export interface AuthenticatedRequest extends Express.Request {
  user: JwtPayload;
}

/**
 * Request with file upload (if needed for future features)
 */
export interface RequestWithFile extends Express.Request {
  file?: Express.Multer.File;
  files?: Express.Multer.File[];
}

/**
 * Paginated request query parameters
 */
export interface PaginatedRequest extends Express.Request {
  query: {
    page?: string;
    limit?: string;
    sort?: string;
    order?: "asc" | "desc";
    search?: string;
    [key: string]: string | undefined;
  };
}

// Ensure this file is treated as a module
export {};
