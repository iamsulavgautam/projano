import { PaymentStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';

function emptyToUndefined({ value }: { value: unknown }) {
  if (value === '' || value === null) return undefined;
  return value;
}

export class CreatePaymentDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  description?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  referenceNote?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsDateString()
  receivedAt?: string;
}
