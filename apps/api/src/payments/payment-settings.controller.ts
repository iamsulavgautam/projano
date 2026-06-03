import { Controller, Get, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('client/payment-settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientPaymentSettingsController {
  constructor(private readonly config: ConfigService) {}

  @Get()
  getSettings() {
    return {
      qrImageUrl: this.config.get<string>('bank.qrImageUrl') ?? '/bank-qr.svg',
      accountName: this.config.get<string>('bank.accountName') ?? 'Projano',
      accountDetails: this.config.get<string>('bank.accountDetails') ?? '',
    };
  }
}
