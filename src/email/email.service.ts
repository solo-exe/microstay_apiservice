import { Injectable } from '@nestjs/common';
import { createTransport, SendMailOptions, Transporter } from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

import { EmailSenderEnum, EmailSenderlDTO } from './email.dto';
import { ConfigService } from '@nestjs/config';
import { TemplateEngine } from './template-engine';
import { KYCItemType } from '../kyc/kyc.service';
import { BookingType } from 'src/db/entities/booking.entity';

@Injectable()
export class EmailService {
  private readonly config: EmailSenderlDTO;

  constructor(private readonly configService: ConfigService) {
    this.config = {
      auth: {
        user: configService.get<string>('SMTP_USER') as string,
        pass: configService.get<string>('SMTP_PASS') as string,
      },
      senders: {
        notify: 'icesynochi@outlook.com',
      },
      host: this.configService.get<string>('SMTP_HOST') as string,
      port: Number(this.configService.get<string>('SMTP_PORT')),
    };
  }

  private async sendMail(input: {
    email: string;
    subject: string;
    html: string;
    sender: EmailSenderEnum;
  }): Promise<void> {
    try {
      const { email, subject, html, sender } = input;

      const mailOptions: SendMailOptions = {
        from: `"MicroStay" <${this.config.senders[sender]}>`,
        sender: this.config.senders[sender],
        to: email,
        subject,
        html,
      };

      const transporterArgs: SMTPTransport.Options = {
        host: this.config.host,
        port: this.config.port,
        secure: false,
        auth: this.config.auth,
        tls: {
          // do not fail on invalid certs
          rejectUnauthorized: false,
        },
      };

      const transporter: Transporter = createTransport(transporterArgs);
      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async sendOTP(input: {
    firstName: string;
    otp: string;
    email: string;
    expiresAt: string;
  }): Promise<void> {
    const html = TemplateEngine.parseTemplate('otp', input);
    const subject = 'One Time Password';
    await this.sendMail({ email: input.email, subject, html, sender: EmailSenderEnum.notify });
  }

  async testEmail(input: { email: string }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('test', input);
    const subject = 'Testing Email Integration';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendCronJobTestEmail(input: { email: string }): Promise<void> {
    console.log(`GET'S HERE`);
    const { email } = input;
    const html = TemplateEngine.parseTemplate('cron-job-test', {
      ...input,
      timestamp: new Date().toLocaleString('en-US', {
        timeZone: 'Africa/Lagos',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });
    const subject = '🔄 Cron Job Status Check - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  // ===== Agent Profile Approval/Rejection =====
  async sendAgentProfileApproval(input: {
    email: string;
    firstName: string;
    profileType: 'individual' | 'company';
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('agent-profile-approved', input);
    const subject = 'Your Seller Profile Has Been Approved - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendAgentProfileRejection(input: {
    email: string;
    firstName: string;
    profileType: 'individual' | 'company';
    comment?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('agent-profile-rejected', input);
    const subject = 'Seller Profile Review Result - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  // ===== Vehicle Approval/Rejection =====
  async sendVehicleApproval(input: {
    email: string;
    firstName: string;
    brand: string;
    model: string;
    year?: number;
    colourName?: string;
    plateNumber?: string;
    city?: string;
    state?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('vehicle-approved', input);
    const subject = 'Your Vehicle Has Been Approved - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendVehicleRejection(input: {
    email: string;
    firstName: string;
    brand: string;
    model: string;
    year?: number;
    reviewComment?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('vehicle-rejected', input);
    const subject = 'Vehicle Review Result - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendVehicleInspectionRequest(input: {
    email: string;
    firstName: string;
    brand: string;
    model: string;
    year?: number;
    colourName?: string;
    plateNumber?: string;
    address: string;
    hostName: string;
    hostEmail: string;
    hostPhone?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('vehicle-inspection-request', input);
    const subject = 'Vehicle Inspection Required - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  // ===== Listing Approval/Rejection =====
  async sendListingApproval(input: {
    email: string;
    firstName: string;
    listingTitle?: string;
    address?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('listing-approved', input);
    const subject = 'Your Listing Has Been Approved - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendListingRejection(input: {
    email: string;
    firstName: string;
    reason: string;
    listingTitle?: string;
    address?: string;
    comment?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('listing-rejected', input);
    const subject = 'Listing Review Result - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendListingBookingConfirmation(input: {
    address: string;
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    checkInCode: string;
    bookingReference: string;
    profile: { fullName: string; email: string; phoneNumber: string };
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-confirmation', input);
    const subject = 'Booking Payment Confirmation';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendEventBookingConfirmation(input: {
    address: string;
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    checkInCode: string;
    bookingReference: string;
    profile: { fullName: string; email: string; phoneNumber: string };
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('event-booking-confirmation', input);
    const subject = 'Booking Payment Confirmation';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendVehicleBookingConfirmation(input: {
    address: string;
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    checkInCode: string;
    bookingReference: string;
    profile: { fullName: string; email: string; phoneNumber: string };
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('vehicle-booking-confirmation', input);
    const subject = 'Booking Payment Confirmation';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendBookingPaymentNotification(input: {
    email: string;
    firstName: string;
    amountPaid: number;
    reference: string;
    bookingReference: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-payment', input);
    const subject = 'Booking Payment Notification';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendNewRequestNotification(input: {
    email: string;
    reference: string;
    firstName: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-request', input);
    const subject = 'New Booking Request';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendBookingAcceptedNotification(input: {
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    listingAddress: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-accepted', input);
    const subject = 'Booking Accepted - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendAutoBookingAcceptedNotificationToSeller(input: {
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    listingAddress: string;
    type: BookingType;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-auto-accepted', input);
    const subject = 'Booking Accepted - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendBookingRejectedNotification(input: {
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    listingAddress: string;
    reason: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-rejected', input);
    const subject = 'Booking Update - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendPaymentConfirmation(input: {
    email: string;
    firstName: string;
    amount: number;
    currency: string;
    reference: string;
    paymentDate: string;
    paymentMethod: string;
    channel: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('payment-confirmation', input);
    const subject = 'Payment Confirmation - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendKYCConfirmation(input: {
    email: string;
    firstName: string;
    kycItem: KYCItemType;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('kyc-approved', input);
    const subject = 'KYC Confirmation - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendKYCRejection(input: {
    email: string;
    firstName: string;
    kycItem: KYCItemType;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('kyc-rejected', input);
    const subject = 'KYC Feedback - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendBookingActiveNotification(input: {
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    checkInCode: string;
    listingAddress: string;
    checkIn: string;
    checkOut: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-active', input);
    const subject = 'Your Booking is Now Active - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendHostBookingActiveNotification(input: {
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    listingAddress: string;
    checkIn: string;
    checkOut: string;
    guestName: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('host-booking-active', input);
    const subject = 'Guest Check-in - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendBookingCompletionNotification(input: {
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    listingAddress: string;
    checkIn: string;
    checkOut: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('booking-completion', input);
    const subject = 'Booking Completed - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendHostBookingCompletionNotification(input: {
    email: string;
    firstName: string;
    lastName: string;
    reference: string;
    listingAddress: string;
    checkIn: string;
    checkOut: string;
    guestName: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('host-booking-completion', input);
    const subject = 'Guest Check-out - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  // ===== Event Approval/Rejection =====
  async sendEventApproval(input: {
    email: string;
    firstName: string;
    eventTitle?: string;
    address?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('event-approved', input);
    const subject = 'Your Listing Has Been Approved - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }

  async sendEventRejection(input: {
    email: string;
    firstName: string;
    reason: string;
    eventTitle?: string;
    address?: string;
    comment?: string;
  }): Promise<void> {
    const { email } = input;
    const html = TemplateEngine.parseTemplate('event-rejected', input);
    const subject = 'Listing Review Result - MicroStay';
    await this.sendMail({ email, subject, html, sender: EmailSenderEnum.notify });
  }
}
