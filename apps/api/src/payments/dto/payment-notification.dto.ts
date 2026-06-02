import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SubmitPaymentNotificationDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  transactionReference?: string;
}
