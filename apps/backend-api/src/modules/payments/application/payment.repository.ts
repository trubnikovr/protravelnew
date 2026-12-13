import type { Payment } from '../domain/payment';
import type { PaymentPayableType } from '../domain/payment.types';

export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');

export interface PaymentRepository {
  save(payment: Payment): Promise<void>;
  saveSucceeded(payment: Payment, webhook?: { provider: string; eventKey: string; payload: Record<string, unknown> }): Promise<void>;
  findById(customerId: string, paymentId: string): Promise<Payment | null>;
  findByIdempotencyKey(
    customerId: string,
    idempotencyKey: string,
  ): Promise<Payment | null>;
  findByProviderOrderId(
    provider: string,
    providerOrderId: string,
  ): Promise<Payment | null>;
  findActiveForPayable(customerId: string, payableType: PaymentPayableType, payableId: string, now: Date): Promise<Payment | null>;
  recordWebhook(
    provider: string,
    eventKey: string,
    payload: Record<string, unknown>,
  ): Promise<boolean>;
}
