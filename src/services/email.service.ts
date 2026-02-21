// src/services/email.service.ts
import nodemailer from "nodemailer";
import config from "../config/env";
import logger from "../config/logger";

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_PORT === 465,
      auth: {
        user: config.SMTP_USER,
        pass: config.SMTP_PASS,
      },
    });
  }

  async sendWelcomeEmail(to: string, name?: string) {
    const subject = "Welcome to AI Backend API";
    const html = `
      <h1>Welcome${name ? `, ${name}` : ""}!</h1>
      <p>Thank you for signing up. We're excited to have you on board!</p>
      <p>You can now:</p>
      <ul>
        <li>Generate code for your projects</li>
        <li>Use AI-powered assistance</li>
        <li>Manage cloud resources</li>
      </ul>
      <p>If you have any questions, feel free to contact our support team.</p>
    `;

    return this.sendEmail(to, subject, html);
  }

  async sendPasswordResetEmail(to: string, resetToken: string) {
    const resetUrl = `${config.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const subject = "Password Reset Request";
    const html = `
      <h1>Password Reset</h1>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    return this.sendEmail(to, subject, html);
  }

  async sendPasswordChangeNotification(to: string) {
    const subject = "Password Changed Successfully";
    const html = `
      <h1>Password Changed</h1>
      <p>Your password has been successfully changed.</p>
      <p>If you didn't make this change, please contact support immediately.</p>
    `;

    return this.sendEmail(to, subject, html);
  }

  async send2FAEnabledNotification(to: string) {
    const subject = "Two-Factor Authentication Enabled";
    const html = `
      <h1>2FA Enabled</h1>
      <p>Two-factor authentication has been enabled on your account.</p>
      <p>If you didn't enable this, please secure your account immediately.</p>
    `;

    return this.sendEmail(to, subject, html);
  }

  async sendCloudResourceNotification(
    to: string,
    resourceName: string,
    action: string,
  ) {
    const subject = `Cloud Resource ${action}`;
    const html = `
      <h1>Cloud Resource Update</h1>
      <p>Resource "${resourceName}" has been ${action}.</p>
      <p>Login to your dashboard to view more details.</p>
    `;

    return this.sendEmail(to, subject, html);
  }

  private async sendEmail(to: string, subject: string, html: string) {
    try {
      const mailOptions = {
        from: config.SMTP_FROM,
        to,
        subject,
        html,
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error("Email sending failed:", error);
      throw error;
    }
  }
}

export const emailService = new EmailService();
