import { Inject, Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { and, asc, eq, isNull, lte, sql } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { DomainEventPublisher } from '@core/events/domain-event.publisher';
import { CurrencyCode } from '@shared/domain/enums';
import { PaymentSucceededDomainEvent } from '../domain/payment.events';
import { paymentSuccessOutbox, payments } from '../infrastructure/persistence/payment.schema';

@Injectable()
export class PaymentOutboxWorker {
  private readonly logger = new Logger(PaymentOutboxWorker.name);
  private running = false;
  constructor(@Inject(DRIZZLE_DB) private readonly db: Database, private readonly events: DomainEventPublisher) {}

  @Interval(5000)
  async process(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try { await this.processOne(); }
    catch (error) { this.logger.error({ err: error }, 'Payment outbox processing failed'); }
    finally { this.running = false; }
  }

  private async processOne(): Promise<void> {
    await this.db.transaction(async tx => {
      const [outbox] = await tx.select().from(paymentSuccessOutbox)
        .where(and(isNull(paymentSuccessOutbox.processedAt), lte(paymentSuccessOutbox.nextAttemptAt, new Date())))
        .orderBy(asc(paymentSuccessOutbox.createdAt)).limit(1).for('update', { skipLocked: true });
      if (!outbox) return;
      const [payment] = await tx.select().from(payments).where(eq(payments.id, outbox.paymentId));
      try {
        if (!payment || !payment.providerPaymentId || !payment.paidAt) throw new Error('Invalid payment outbox record');
        if (payment.currency !== CurrencyCode.RUB) throw new Error('Unsupported payment currency');
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`payment-order:${payment.payableType}:${payment.payableId}`}))`);
        await this.events.publishAsync(new PaymentSucceededDomainEvent(payment.id, {
          payableType: payment.payableType, payableId: payment.payableId,
          provider: payment.provider as 'raiffeisen' | 'mock', providerPaymentId: payment.providerPaymentId,
          amount: { amount: payment.totalAmount, currency: CurrencyCode.RUB }, paidAt: payment.paidAt.toISOString(),
        }));
        await tx.update(paymentSuccessOutbox).set({ processedAt: new Date(), lastError: null }).where(eq(paymentSuccessOutbox.paymentId, payment.id));
      } catch (error) {
        this.logger.error({ err: error, paymentId: outbox.paymentId }, 'Payment success processing failed; will retry');
        await tx.update(paymentSuccessOutbox).set({ attempts: outbox.attempts + 1, lastError: error instanceof Error ? error.name.slice(0, 255) : 'UnknownError', nextAttemptAt: new Date(Date.now() + 30000) }).where(eq(paymentSuccessOutbox.paymentId, outbox.paymentId));
      }
    });
  }
}
