import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0 && process.env.NODE_ENV === "production") {
  console.error("❌ Missing required environment variables:", missingEnvVars);
  process.exit(1);
}

export const config = {
  // Environment
  env: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "5000", 10),

  // MongoDB
  mongoose: {
    url:
      process.env.MONGODB_URI || "mongodb://localhost:27017/admin_project_db",
    options: {
      autoIndex: process.env.NODE_ENV !== "production",
    },
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || "your_super_secret_jwt_key_development",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },

  // Invite settings
  invite: {
    expiresInHours: parseInt(process.env.INVITE_EXPIRES_HOURS || "168", 10), // 7 days default
    tokenLength: 32,
  },

  // Pagination
  pagination: {
    defaultLimit: parseInt(process.env.PAGINATION_DEFAULT_LIMIT || "10", 10),
    maxLimit: parseInt(process.env.PAGINATION_MAX_LIMIT || "100", 10),
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || "info",
    dir: process.env.LOG_DIR || "logs",
  },

  // Email (mock for this project)
  email: {
    from: process.env.EMAIL_FROM || "noreply@adminproject.com",
    replyTo: process.env.EMAIL_REPLY_TO || "support@adminproject.com",
  },

  // Frontend URLs (for CORS and invite links)
  frontend: {
    url: process.env.FRONTEND_URL || "http://localhost:5173",
    invitePath: "/register",
  },
};

// Type-safe config access
export type Config = typeof config;
export type MongooseConfig = Config["mongoose"];
export type JwtConfig = Config["jwt"];
export type PaginationConfig = Config["pagination"];

// Helper to check environment
export const isProduction = config.env === "production";
export const isDevelopment = config.env === "development";
export const isTest = config.env === "test";
