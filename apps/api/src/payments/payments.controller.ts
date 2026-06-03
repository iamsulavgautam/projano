import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { Client } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { SubmitPaymentNotificationDto } from './dto/payment-notification.dto';
import { ReviewPaymentDto } from './dto/review-payment.dto';

@Controller('admin/projects/:projectId/payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminPaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  create(@Param('projectId') projectId: string, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(projectId, dto);
  }

  @Get()
  findAll(@Param('projectId') projectId: string) {
    return this.paymentsService.findAll(projectId);
  }

  @Get('summary')
  getSummary(@Param('projectId') projectId: string) {
    return this.paymentsService.getProjectFinancialSummary(projectId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentsService.findOne(id);
  }

  @Patch(':id/review')
  reviewClientPayment(@Param('id') id: string, @Body() dto: ReviewPaymentDto) {
    return this.paymentsService.reviewClientPayment(id, dto.received);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePaymentDto) {
    return this.paymentsService.update(id, dto);
  }

  @Patch('notifications/:notificationId/reviewed')
  markReviewed(@Param('notificationId') notificationId: string) {
    return this.paymentsService.markNotificationReviewed(notificationId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.paymentsService.remove(id);
  }
}

@Controller('client/projects/:projectId/payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
export class ClientPaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  findAll(@Param('projectId') projectId: string, @CurrentUser() client: Client) {
    return this.paymentsService.findForClient(projectId, client.id);
  }

  @Get('summary')
  getSummary(@Param('projectId') projectId: string, @CurrentUser() client: Client) {
    return this.paymentsService
      .findForClient(projectId, client.id)
      .then(() => this.paymentsService.getProjectFinancialSummary(projectId));
  }

  @Post(':paymentId/notify')
  submitNotification(
    @Param('paymentId') paymentId: string,
    @CurrentUser() client: Client,
    @Body() dto: SubmitPaymentNotificationDto,
  ) {
    return this.paymentsService.submitNotification(paymentId, client.id, dto);
  }
}
