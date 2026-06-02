import { Module } from '@nestjs/common';
import {
  AdminPaymentsController,
  ClientPaymentsController,
} from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  controllers: [AdminPaymentsController, ClientPaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
