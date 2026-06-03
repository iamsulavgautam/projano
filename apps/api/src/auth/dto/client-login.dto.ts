import { IsString, MinLength } from 'class-validator';

export class ClientLoginDto {
  @IsString()
  @MinLength(2, { message: 'name must be at least 2 characters' })
  name!: string;
}
