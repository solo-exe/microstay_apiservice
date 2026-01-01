import { IsString, IsEmail } from 'class-validator';

export class SMTPAuthDTO {
  @IsEmail()
  user: string;

  @IsString()
  pass: string;
}

export enum EmailSenderEnum {
  notify = 'notify',
}

export class EmailSenderlDTO {
  auth: SMTPAuthDTO;
  senders: Record<EmailSenderEnum, string>;
  host: string;
  port: number;
}
