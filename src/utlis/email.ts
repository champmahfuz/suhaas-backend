import { config } from "../config";
import logger from "./logger";

/**
 * Email interface
 */
export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  cc?: string | string[];
  bcc?: string | string[];
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}

/**
 * Mock email utility for development
 * In production, integrate with real email service like SendGrid, AWS SES, etc.
 */
export class EmailUtil {
  private static isProduction = config.env === "production";

  /**
   * Send an email
   */
  public static async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const emailData = {
        from: options.from || config.email.from,
        to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || this.stripHtml(options.html),
        cc: options.cc
          ? Array.isArray(options.cc)
            ? options.cc.join(", ")
            : options.cc
          : undefined,
        bcc: options.bcc
          ? Array.isArray(options.bcc)
            ? options.bcc.join(", ")
            : options.bcc
          : undefined,
        attachments: options.attachments || [],
        timestamp: new Date().toISOString(),
        environment: config.env,
      };

      // In development, log the email instead of sending
      if (!this.isProduction) {
        await this.logEmail(emailData);
        return true;
      }

      // In production, integrate with real email service
      // Example with SendGrid:
      // return await this.sendWithSendGrid(emailData);

      // For now, log and return true (mock success)
      logger.info("Email would be sent in production", {
        to: emailData.to,
        subject: emailData.subject,
      });

      return true;
    } catch (error) {
      logger.error("Failed to send email", error);
      return false;
    }
  }

  /**
   * Send invitation email
   */
  public static async sendInvitation(
    to: string,
    inviteToken: string,
    role: string,
    inviterName?: string
  ): Promise<boolean> {
    const inviteLink = `${config.frontend.url}${config.frontend.invitePath}?token=${inviteToken}`;

    const subject = `Invitation to join Admin Project Management System`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background-color: #4f46e5; 
            color: white; 
            text-decoration: none; 
            border-radius: 4px; 
            margin: 20px 0; 
          }
          .footer { 
            margin-top: 30px; 
            padding-top: 20px; 
            border-top: 1px solid #eee; 
            color: #666; 
            font-size: 12px; 
            text-align: center;
          }
          .role-badge {
            display: inline-block;
            padding: 4px 12px;
            background-color: #e0e7ff;
            color: #4f46e5;
            border-radius: 12px;
            font-size: 14px;
            font-weight: bold;
            margin: 5px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Project Management System</h1>
          </div>
          <div class="content">
            <h2>You've been invited!</h2>
            <p>Hello,</p>
            <p>You have been invited to join the Admin Project Management System.</p>
            
            <div style="margin: 20px 0;">
              <p><strong>Invitation Details:</strong></p>
              <p>Email: <strong>${to}</strong></p>
              <p>Role: <span class="role-badge">${role}</span></p>
              ${inviterName ? `<p>Invited by: <strong>${inviterName}</strong></p>` : ""}
            </div>
            
            <p>To complete your registration, please click the button below:</p>
            
            <div style="text-align: center;">
              <a href="${inviteLink}" class="button">Accept Invitation</a>
            </div>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="background-color: #f0f0f0; padding: 10px; border-radius: 4px; word-break: break-all;">
              ${inviteLink}
            </p>
            
            <p><strong>Note:</strong> This invitation link will expire in 7 days.</p>
            
            <p>If you did not expect this invitation, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>This is an automated message from Admin Project Management System.</p>
            <p>© ${new Date().getFullYear()} Admin Project Management. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail({
      to,
      subject,
      html,
    });
  }

  /**
   * Send password reset email
   */
  public static async sendPasswordReset(
    to: string,
    resetToken: string,
    userName?: string
  ): Promise<boolean> {
    const resetLink = `${config.frontend.url}/reset-password?token=${resetToken}`;

    const subject = `Password Reset Request`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background-color: #dc2626; 
            color: white; 
            text-decoration: none; 
            border-radius: 4px; 
            margin: 20px 0; 
          }
          .footer { 
            margin-top: 30px; 
            padding-top: 20px; 
            border-top: 1px solid #eee; 
            color: #666; 
            font-size: 12px; 
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset</h1>
          </div>
          <div class="content">
            <h2>Reset Your Password</h2>
            ${userName ? `<p>Hello ${userName},</p>` : "<p>Hello,</p>"}
            <p>We received a request to reset your password for the Admin Project Management System.</p>
            
            <p>To reset your password, please click the button below:</p>
            
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Reset Password</a>
            </div>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="background-color: #f0f0f0; padding: 10px; border-radius: 4px; word-break: break-all;">
              ${resetLink}
            </p>
            
            <p><strong>Note:</strong> This link will expire in 1 hour.</p>
            
            <p>If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
          </div>
          <div class="footer">
            <p>This is an automated message from Admin Project Management System.</p>
            <p>© ${new Date().getFullYear()} Admin Project Management. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail({
      to,
      subject,
      html,
    });
  }

  /**
   * Send welcome email
   */
  public static async sendWelcomeEmail(
    to: string,
    userName: string,
    role: string
  ): Promise<boolean> {
    const loginLink = `${config.frontend.url}/login`;

    const subject = `Welcome to Admin Project Management System`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #059669; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px; background-color: #f9f9f9; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background-color: #059669; 
            color: white; 
            text-decoration: none; 
            border-radius: 4px; 
            margin: 20px 0; 
          }
          .footer { 
            margin-top: 30px; 
            padding-top: 20px; 
            border-top: 1px solid #eee; 
            color: #666; 
            font-size: 12px; 
            text-align: center;
          }
          .role-badge {
            display: inline-block;
            padding: 4px 12px;
            background-color: #d1fae5;
            color: #059669;
            border-radius: 12px;
            font-size: 14px;
            font-weight: bold;
            margin: 5px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome Aboard!</h1>
          </div>
          <div class="content">
            <h2>Welcome, ${userName}!</h2>
            <p>Your account has been successfully created.</p>
            
            <div style="margin: 20px 0;">
              <p><strong>Account Details:</strong></p>
              <p>Email: <strong>${to}</strong></p>
              <p>Role: <span class="role-badge">${role}</span></p>
            </div>
            
            <p>You can now login to the Admin Project Management System:</p>
            
            <div style="text-align: center;">
              <a href="${loginLink}" class="button">Login to Dashboard</a>
            </div>
            
            <p>Or visit: <code>${loginLink}</code></p>
            
            <h3>Getting Started:</h3>
            <ul>
              <li>Complete your profile setup</li>
              <li>Explore the dashboard features</li>
              ${role === "ADMIN" ? "<li>Manage users and projects from the admin panel</li>" : ""}
              ${role === "MANAGER" ? "<li>Review and manage assigned projects</li>" : ""}
              <li>Check out the documentation for guidance</li>
            </ul>
            
            <p>If you have any questions, please contact the system administrator.</p>
          </div>
          <div class="footer">
            <p>This is an automated welcome message from Admin Project Management System.</p>
            <p>© ${new Date().getFullYear()} Admin Project Management. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail({
      to,
      subject,
      html,
    });
  }

  /**
   * Log email in development
   */
  private static async logEmail(emailData: any): Promise<void> {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: "EMAIL_MOCK",
      environment: config.env,
      data: {
        to: emailData.to,
        subject: emailData.subject,
        from: emailData.from,
        htmlPreview: emailData.html.substring(0, 200) + "...",
        text: emailData.text,
      },
    };

    // Log to console in development
    console.log("\n📧 EMAIL SENT (MOCK):");
    console.log("=".repeat(50));
    console.log(`To: ${emailData.to}`);
    console.log(`From: ${emailData.from}`);
    console.log(`Subject: ${emailData.subject}`);
    console.log(`Text: ${emailData.text?.substring(0, 100)}...`);
    console.log("=".repeat(50));

    // Also log to file
    logger.info("Email sent (mock)", logEntry);
  }

  /**
   * Strip HTML tags for plain text version
   */
  private static stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, " ") // Remove HTML tags
      .replace(/\s+/g, " ") // Collapse multiple spaces
      .trim();
  }

  /**
   * Example SendGrid integration (for production)
   */
  private static async sendWithSendGrid(emailData: any): Promise<boolean> {
    // This is an example implementation for SendGrid
    // You would need to install @sendgrid/mail and set SENDGRID_API_KEY

    /*
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    
    const msg = {
      to: emailData.to,
      from: emailData.from,
      subject: emailData.subject,
      text: emailData.text,
      html: emailData.html,
    };
    
    try {
      await sgMail.send(msg);
      return true;
    } catch (error) {
      logger.error('SendGrid error', error);
      return false;
    }
    */

    // For now, return mock success
    return true;
  }
}

// Convenience exports
export const sendEmail = EmailUtil.sendEmail;
export const sendInvitation = EmailUtil.sendInvitation;
export const sendWelcomeEmail = EmailUtil.sendWelcomeEmail;
export const sendPasswordReset = EmailUtil.sendPasswordReset;

export default EmailUtil;
