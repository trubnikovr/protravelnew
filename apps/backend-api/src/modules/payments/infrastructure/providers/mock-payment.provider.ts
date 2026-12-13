import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  CreateProviderOrderInput,
  PaymentProviderPort,
  ProviderOrderResult,
  ProviderPaymentWebhook,
} from '../../application/payment-provider.port';

@Injectable()
export class MockPaymentProvider implements PaymentProviderPort {
  readonly name = 'mock';
  readonly paymentOptions = [
    { method: 'SBP', title: 'СБП', imageKey: 'sbp' },
    { method: 'ACQUIRING', title: 'Банковская карта', imageKey: 'bank-card' },
  ] as const;

  constructor(private readonly config: ConfigService) {}

  createOrder(input: CreateProviderOrderInput): Promise<ProviderOrderResult> {
    const baseUrl = (
      this.config.get<string>('MOCK_PAYMENT_BASE_URL') ||
      this.config.get<string>('PUBLIC_API_URL') ||
      'http://localhost:3000'
    ).replace(/\/$/, '');
    return Promise.resolve({
      paymentUrl: `${baseUrl}/api/v1/mock-payments/${input.orderId}`,
    });
  }

  parseWebhook(): ProviderPaymentWebhook {
    throw new Error('Mock provider does not accept Raiffeisen webhooks');
  }
}
