import type { CurrencyCode } from '@shared/domain/enums';

export enum PaymentPayableType {
  TOUR_BOOKING = 'tour_booking',
  FLIGHT_ORDER = 'flight_order',
}

export enum PaymentStatus {
  CREATING = 'creating',
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  EXPIRED = 'expired',
  REFUND_PENDING = 'refund_pending',
  PARTIALLY_REFUNDED = 'partially_refunded',
  REFUNDED = 'refunded',
}

export const PAYMENT_METHODS = ['SBP', 'ACQUIRING'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface PaymentMoney {
  amount: string;
  currency: CurrencyCode;
}
