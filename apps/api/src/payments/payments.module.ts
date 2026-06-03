import { Module } from '@nestjs/common';
import {
  AdminPaymentsController,
  ClientPaymentsController,
} from './payments.controller';
import { ClientPaymentSettingsController } from './payment-settings.controller';
import { PaymentsService } from './payments.service';

@Module({
  controllers: [
    AdminPaymentsController,
    ClientPaymentsController,
    ClientPaymentSettingsController,
  ],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
