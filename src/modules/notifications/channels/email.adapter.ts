import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModuleRef } from '@nestjs/core';
import { Notification, NotificationChannel, User } from '@prisma/client';
import * as nodemailer from 'nodemailer';
import { DeliveryResult, NotificationChannelAdapter } from './channel.types';
import { ServerPrintService } from '../../administration/setup/server-print.service';

/**
 * EMAIL delivery over SMTP. A company's own mail server (Server Print
 * Configuration) is used when it has one switched on; otherwise the
 * server-wide SMTP_* settings. With neither, delivery fails with
 * `smtp_not_configured` and the in-app copy is all the user gets.
 */
@Injectable()
export class EmailAdapter implements NotificationChannelAdapter {
  readonly channel = NotificationChannel.EMAIL;
  private readonly logger = new Logger(EmailAdapter.name);
  private transporter?: nodemailer.Transporter;

  constructor(
    private readonly config: ConfigService,
    private readonly moduleRef: ModuleRef,
  ) {}

  /** Whether a server exists depends on the company, so deliver() decides. */
  isConfigured(): boolean {
    return true;
  }

  async deliver(notification: Notification, recipient: User): Promise<DeliveryResult> {
    if (!recipient.email) return { ok: false, failureReason: 'no_recipient_email' };
    try {
      const mail = await this.mailer(notification.companyId);
      if (!mail) {
        this.logger.log(`[email/skipped] to=${recipient.email} subject="${notification.subject}"`);
        return { ok: false, failureReason: 'smtp_not_configured' };
      }
      const info = await mail.transporter.sendMail({
        from: mail.from,
        to: recipient.email,
        subject: notification.subject ?? `[ERP] ${notification.category}`,
        text: notification.body,
      });
      this.logger.log(`[email] to=${recipient.email} id=${info.messageId}`);
      return { ok: true, sentAt: new Date() };
    } catch (e) {
      const msg = (e as Error).message;
      this.logger.warn(`[email/failed] to=${recipient.email}: ${msg}`);
      return { ok: false, failureReason: msg };
    }
  }

  private async mailer(
    companyId: string | null,
  ): Promise<{ transporter: nodemailer.Transporter; from: string } | null> {
    if (companyId) {
      const own = await this.moduleRef
        .get(ServerPrintService, { strict: false })
        .transportFor(companyId);
      if (own) return own;
    }
    if (!this.config.get<string>('notifications.smtp.host')) return null;
    return {
      transporter: this.transport(),
      from: this.config.get<string>('notifications.smtp.from', 'noreply@erp.local'),
    };
  }
  private transport(): nodemailer.Transporter {
    if (this.transporter) return this.transporter;
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('notifications.smtp.host'),
      port: this.config.get<number>('notifications.smtp.port', 587),
      secure: this.config.get<boolean>('notifications.smtp.secure', false),
      auth: this.config.get<string>('notifications.smtp.user')
        ? {
            user: this.config.get<string>('notifications.smtp.user')!,
            pass: this.config.get<string>('notifications.smtp.pass')!,
          }
        : undefined,
    });
    return this.transporter;
  }
}
