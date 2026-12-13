import {
  Controller,
  Get,
  Header,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus } from '@modules/payments/domain/payment.types';
import type { Payment } from '@modules/payments/domain/payment';
import { PaymentsService } from '@modules/payments';

@ApiExcludeController()
@Controller('mock-payments')
export class MockPaymentController {
  constructor(
    private readonly payments: PaymentsService,
    private readonly config: ConfigService,
  ) {}

  @Get(':orderId')
  @Header('Content-Type', 'text/html; charset=utf-8')
  async checkout(@Param('orderId', ParseUUIDPipe) orderId: string): Promise<string> {
    return this.render(await this.payments.getMockCheckout(orderId));
  }

  @Post(':orderId/succeed')
  @HttpCode(200)
  @Header('Content-Type', 'text/html; charset=utf-8')
  async succeed(@Param('orderId', ParseUUIDPipe) orderId: string): Promise<string> {
    return this.render(await this.payments.completeMockCheckout(orderId, true));
  }

  @Post(':orderId/fail')
  @HttpCode(200)
  @Header('Content-Type', 'text/html; charset=utf-8')
  async fail(@Param('orderId', ParseUUIDPipe) orderId: string): Promise<string> {
    return this.render(await this.payments.completeMockCheckout(orderId, false));
  }

  private render(payment: Payment): string {
    const orderId = this.escape(payment.providerOrderId);
    const title = payment.status === PaymentStatus.SUCCEEDED
      ? 'Оплата прошла (тест)'
      : payment.status === PaymentStatus.FAILED
        ? 'Тестовая оплата отклонена'
        : 'Тестовая оплата';
    const actions = payment.status === PaymentStatus.PENDING
      ? `<form method="post" action="/api/v1/mock-payments/${orderId}/succeed"><button type="submit">Имитировать успешную оплату</button></form><form method="post" action="/api/v1/mock-payments/${orderId}/fail"><button type="submit">Имитировать отказ</button></form>`
      : `<a href="${this.escape(this.returnUrl(payment))}">Вернуться в приложение</a>`;
    return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><body><main><p><strong>ТЕСТОВЫЙ ПЛАТЁЖ</strong></p><h1>${title}</h1><p>Сумма: ${this.escape(payment.amount.formatWhole())}</p><p>Способ: ${this.escape(payment.paymentMethod ?? 'не выбран')}</p><p>Заказ: ${orderId}</p>${actions}</main></body></html>`;
  }

  private returnUrl(payment: Payment): string {
    const base = this.config.get<string>('PAYMENT_RETURN_URL') ?? 'protravel://payments/result';
    const separator = base.includes('?') ? '&' : '?';
    return `${base}${separator}paymentId=${encodeURIComponent(payment.id.toString())}`;
  }

  private escape(value: string): string {
    return value.replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character]!);
  }
}
