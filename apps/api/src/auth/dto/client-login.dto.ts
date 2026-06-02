import { IsString, IsUUID } from 'class-validator';

export class ClientLoginDto {
  @IsString()
  @IsUUID('4', { message: 'token must be a valid UUID v4' })
  token!: string;
}
