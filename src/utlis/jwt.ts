import jwt from "jsonwebtoken";
import { jwtConfig } from "../config/jwt";
import { AppError } from "../errors/AppError";
import { JwtPayload } from "../types/app.types";

/**
 * JWT token utility
 */
export class JwtUtil {
  /**
   * Generate access token
   */
  public static generateAccessToken(payload: JwtPayload): string {
    return jwt.sign(
      payload,
      jwtConfig.secret as any,
      {
        expiresIn: jwtConfig.expiresIn,
        algorithm: "HS256",
      } as any
    );
  }

  /**
   * Generate invite token
   */
  public static generateInviteToken(email: string, role: string): string {
    return jwt.sign({ email, role, type: "invite" }, jwtConfig.secret, {
      expiresIn: jwtConfig.expirationTimes.invite,
      algorithm: "HS256",
    });
  }

  /**
   * Verify and decode token
   */
  public static verifyToken<T = JwtPayload>(token: string): T {
    try {
      return jwt.verify(token, jwtConfig.secret) as T;
    } catch (error: any) {
      if (error.name === "TokenExpiredError") {
        throw new AppError("Token has expired", 401);
      } else if (error.name === "JsonWebTokenError") {
        throw new AppError("Invalid token", 401);
      }
      throw new AppError("Token verification failed", 401);
    }
  }

  /**
   * Extract token from Authorization header
   */
  public static extractToken(authHeader: string | undefined): string | null {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    return authHeader.substring(7); // Remove 'Bearer ' prefix
  }

  /**
   * Get token expiration time
   */
  public static getTokenExpiration(token: string): Date | null {
    try {
      const decoded = jwt.decode(token, { complete: true });

      if (!decoded || !(decoded as any).payload.exp) {
        return null;
      }

      return new Date((decoded as any).exp * 1000);
    } catch {
      return null;
    }
  }

  /**
   * Check if token is about to expire (within threshold)
   */
  public static isTokenExpiringSoon(
    token: string,
    thresholdMinutes: number = 30
  ): boolean {
    const expiration = this.getTokenExpiration(token);

    if (!expiration) {
      return true;
    }

    const now = new Date();
    const timeUntilExpiration = expiration.getTime() - now.getTime();
    const thresholdMs = thresholdMinutes * 60 * 1000;

    return timeUntilExpiration <= thresholdMs;
  }

  /**
   * Refresh token if it's about to expire
   */
  public static refreshTokenIfNeeded(
    token: string,
    originalPayload: JwtPayload
  ): {
    token: string;
    refreshed: boolean;
    expiresIn: number;
  } {
    if (this.isTokenExpiringSoon(token, 60)) {
      // Refresh if expiring within 60 minutes
      const newToken = this.generateAccessToken(originalPayload);
      const expiration = this.getTokenExpiration(newToken);

      return {
        token: newToken,
        refreshed: true,
        expiresIn: expiration
          ? Math.floor((expiration.getTime() - Date.now()) / 1000)
          : 0,
      };
    }

    const expiration = this.getTokenExpiration(token);

    return {
      token,
      refreshed: false,
      expiresIn: expiration
        ? Math.floor((expiration.getTime() - Date.now()) / 1000)
        : 0,
    };
  }
}

// Convenience exports
export const generateToken = JwtUtil.generateAccessToken;
export const verifyToken = JwtUtil.verifyToken;
export const extractToken = JwtUtil.extractToken;

export default JwtUtil;
