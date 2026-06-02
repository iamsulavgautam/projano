import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateTimeEntryDto {
  @IsInt()
  @Min(1)
  durationMinutes!: number;

  @IsDateString()
  loggedDate!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  milestoneId?: string;
}
