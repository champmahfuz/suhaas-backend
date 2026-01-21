import { Request, Response, NextFunction } from "express";
import { isProduction } from "../config";

/**
 * Request logging middleware
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = Date.now();

  // Log request
  console.log("📥 Incoming Request:", {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get("user-agent"),
    timestamp: new Date().toISOString(),
  });

  // Capture response finish
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const logLevel = res.statusCode >= 400 ? "error" : "info";

    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      userId: (req as any).user?.userId || "anonymous",
      timestamp: new Date().toISOString(),
    };

    if (logLevel === "error") {
      console.error("🔴 Request Error:", logData);
    } else if (!isProduction) {
      console.log("✅ Request Completed:", logData);
    }
  });

  next();
};

/**
 * Response formatter middleware
 * Ensures consistent response structure
 */
export const responseFormatter = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Store original json method
  const originalJson = res.json;

  // Override json method to wrap response
  res.json = function (data: any) {
    const formattedData = {
      success: res.statusCode < 400,
      ...data,
    };

    return originalJson.call(this, formattedData);
  };

  next();
};
