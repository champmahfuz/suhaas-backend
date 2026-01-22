import winston from "winston";
import { config, isProduction } from "../config";
import path from "path";
import fs from "fs";

// Ensure log directory exists
const logDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Define console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: "HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaString = Object.keys(meta).length
      ? `\n${JSON.stringify(meta, null, 2)}`
      : "";
    return `[${timestamp}] ${level}: ${message}${metaString}`;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: config.logging.level || "info",
  format: logFormat,
  defaultMeta: { service: "admin-project-api" },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({
      filename: path.join(logDir, "combined.log"),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

// Add console transport for non-production environments
if (!isProduction) {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

// Log levels
export const LogLevel = {
  ERROR: "error",
  WARN: "warn",
  INFO: "info",
  HTTP: "http",
  VERBOSE: "verbose",
  DEBUG: "debug",
  SILLY: "silly",
} as const;

// Logging helper methods
export const log = {
  // Error logging
  error: (message: string, error?: any, meta?: Record<string, any>) => {
    logger.error(message, {
      error: error?.message || error,
      stack: error?.stack,
      ...meta,
    });
  },

  // Warning logging
  warn: (message: string, meta?: Record<string, any>) => {
    logger.warn(message, meta);
  },

  // Info logging
  info: (message: string, meta?: Record<string, any>) => {
    logger.info(message, meta);
  },

  // HTTP request logging
  http: (message: string, meta?: Record<string, any>) => {
    logger.http(message, meta);
  },

  // Debug logging (only in development)
  debug: (message: string, meta?: Record<string, any>) => {
    if (!isProduction) {
      logger.debug(message, meta);
    }
  },

  // Database query logging
  query: (query: string, parameters?: any[], duration?: number) => {
    if (!isProduction) {
      logger.debug("Database Query", {
        query,
        parameters,
        duration: `${duration}ms`,
      });
    }
  },

  // API request logging
  request: (req: any, res: any, duration?: number) => {
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      userId: req.user?.userId || "anonymous",
    };

    if (res.statusCode >= 400) {
      logger.warn("API Request Error", logData);
    } else {
      logger.http("API Request", logData);
    }
  },

  // Get all logs (for debugging)
  getAllLogs: async (): Promise<string[]> => {
    try {
      const files = fs.readdirSync(logDir);
      const logs: string[] = [];

      for (const file of files) {
        if (file.endsWith(".log")) {
          const content = fs.readFileSync(path.join(logDir, file), "utf-8");
          logs.push(`=== ${file} ===\n${content}`);
        }
      }

      return logs;
    } catch (error) {
      logger.error("Failed to read logs", error);
      return [];
    }
  },
};

// Export logger instance
export default logger;
