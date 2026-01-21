import { config } from "./index";

export const jwtConfig = {
  secret: config.jwt.secret,
  expiresIn: config.jwt.expiresIn,
  algorithm: "HS256" as const,

  // Token types
  tokenTypes: {
    ACCESS: "access",
    REFRESH: "refresh",
    INVITE: "invite",
  },

  // Token expiration times in seconds
  expirationTimes: {
    access: 7 * 24 * 60 * 60, // 7 days in seconds
    refresh: 30 * 24 * 60 * 60, // 30 days in seconds
    invite: 7 * 24 * 60 * 60, // 7 days in seconds
  },
};
