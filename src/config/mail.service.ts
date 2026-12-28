import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly from: string;
  private readonly transporter: nodemailer.Transporter | null;

  constructor(private readonly config: ConfigService) {
    const user = this.config.get<string>('MAIL_USER');
    const pass = this.config.get<string>('MAIL_PASSWORD');
    this.from = this.config.get<string>('MAIL_FROM') ?? user ?? '';

    if (!user || !pass) {
      this.logger.warn(
        'MAIL_USER or MAIL_PASSWORD is not set. Emails will be skipped until they are added in .env.',
      );
      this.transporter = null;
      return;
    }

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  async sendTemporaryPassword(to: string, name: string, tempPassword: string): Promise<void> {
    await this.send(
      to,
      'Your HR System temporary password',
      `Hello ${name},

Your HR System account has been created.

Temporary password: ${tempPassword}

This password is at most 6 characters. Sign in with your email and this password, then change it on first login.

HR System`,
    );
  }

  async sendPasswordOtp(to: string, name: string, otp: string): Promise<void> {
    await this.send(
      to,
      'Your HR System password reset code',
      `Hello ${name},

Your password reset OTP is: ${otp}

This 6-digit code expires in 10 minutes.

HR System`,
    );
  }

  private async send(to: string, subject: string, text: string): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(`Skipped email "${subject}" to ${to} because MAIL_PASSWORD is missing`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: this.from,
        to,
        subject,
        text,
      });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to send email "${subject}" to ${to}: ${detail}`);
    }
  }
}
