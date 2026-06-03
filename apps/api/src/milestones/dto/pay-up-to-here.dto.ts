import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class PayUpToHereDto {
  /** step = this milestone only; cumulative = all steps through this one (default) */
  @IsOptional()
  @IsIn(['step', 'cumulative'])
  mode?: 'step' | 'cumulative';
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  transactionReference?: string;
}
