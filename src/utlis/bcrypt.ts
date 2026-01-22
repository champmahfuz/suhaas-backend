import bcrypt from "bcryptjs";

/**
 * Password utility for hashing and comparing passwords
 */
export class PasswordUtil {
  private static readonly SALT_ROUNDS = 10;
  private static readonly MIN_PASSWORD_LENGTH = 6;

  /**
   * Hash a password
   */
  public static async hash(password: string): Promise<string> {
    if (!password || password.length < this.MIN_PASSWORD_LENGTH) {
      throw new Error(
        `Password must be at least ${this.MIN_PASSWORD_LENGTH} characters`
      );
    }

    const salt = await bcrypt.genSalt(this.SALT_ROUNDS);
    return await bcrypt.hash(password, salt);
  }

  /**
   * Compare password with hash
   */
  public static async compare(
    password: string,
    hash: string
  ): Promise<boolean> {
    if (!password || !hash) {
      return false;
    }

    return await bcrypt.compare(password, hash);
  }

  /**
   * Check if password meets requirements
   */
  public static validate(password: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!password) {
      errors.push("Password is required");
    } else {
      if (password.length < this.MIN_PASSWORD_LENGTH) {
        errors.push(
          `Password must be at least ${this.MIN_PASSWORD_LENGTH} characters`
        );
      }

      // Add more validation rules if needed
      // if (!/[A-Z]/.test(password)) {
      //   errors.push('Password must contain at least one uppercase letter');
      // }
      // if (!/[0-9]/.test(password)) {
      //   errors.push('Password must contain at least one number');
      // }
      // if (!/[^A-Za-z0-9]/.test(password)) {
      //   errors.push('Password must contain at least one special character');
      // }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Generate a random password
   */
  public static generateRandom(length: number = 12): string {
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";
    let password = "";

    // Ensure at least one of each required character type
    password += this.getRandomChar("abcdefghijklmnopqrstuvwxyz"); // lowercase
    password += this.getRandomChar("ABCDEFGHIJKLMNOPQRSTUVWXYZ"); // uppercase
    password += this.getRandomChar("0123456789"); // number
    password += this.getRandomChar("!@#$%^&*()_+-=[]{}|;:,.<>?"); // special

    // Fill remaining characters
    for (let i = 4; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }

    // Shuffle the password
    return password
      .split("")
      .sort(() => Math.random() - 0.5)
      .join("");
  }

  private static getRandomChar(charset: string): string {
    return charset.charAt(Math.floor(Math.random() * charset.length));
  }
}

// Convenience exports
export const hashPassword = PasswordUtil.hash;
export const comparePassword = PasswordUtil.compare;
export const validatePassword = PasswordUtil.validate;
export const generateRandomPassword = PasswordUtil.generateRandom;

export default PasswordUtil;
