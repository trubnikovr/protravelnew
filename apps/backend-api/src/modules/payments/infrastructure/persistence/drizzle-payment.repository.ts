import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, inArray, desc, ne } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { BusinessAuditWriter } from '@modules/audit/application/business-audit.writer';
import type { PaymentRepository } from '../../application/payment.repository';
import type { Payment } from '../../domain/payment';
import { PaymentPersistenceMapper } from './payment-persistence.mapper';
import { PaymentPayableType, PaymentStatus } from '../../domain/payment.types';
import { paymentSuccessOutbox, paymentWebhooks, payments } from './payment.schema';

type PaymentInsert = typeof payments.$inferInsert;

@Injectable()
export class DrizzlePaymentRepository implements PaymentRepository {
  constructor(@Inject(DRIZZLE_DB) private readonly database: Database, private readonly audit: BusinessAuditWriter) {}

  async save(payment: Payment): Promise<void> {
    const values = this.toInsert(payment);
    await this.database.transaction(async tx => {
      const [before] = await tx.select({ status: payments.status }).from(payments).where(eq(payments.id, values.id)).for('update');
      const updated = await tx.insert(payments)
      .values(values)
      .onConflictDoUpdate({
        target: payments.id,
        set: {
          status: values.status,
          providerPaymentId: values.providerPaymentId,
          paymentMethod: values.paymentMethod,
          paymentUrl: values.paymentUrl,
          paidAt: values.paidAt,
          failureCode: values.failureCode,
          updatedAt: values.updatedAt,
        },
        setWhere: ne(payments.status, PaymentStatus.SUCCEEDED),
      }).returning({ id: payments.id });
      if (updated.length && (!before || before.status !== values.status)) await this.audit.write(tx, {
        eventType: before ? 'payment.status_changed' : 'payment.created', entityType: 'payment', entityId: values.id,
        relatedEntityType: values.payableType, relatedEntityId: values.payableId, provider: values.provider,
        previousStatus: before?.status ?? null, newStatus: values.status,
      });
    });
  }

  async saveSucceeded(payment: Payment, webhook?: { provider: string; eventKey: string; payload: Record<string, unknown> }): Promise<void> {
    const values = this.toInsert(payment);
    await this.database.transaction(async tx => {
      const [current] = await tx.select({ status: payments.status }).from(payments).where(eq(payments.id, values.id)).for('update');
      if (!current) throw new Error('Payment not found while recording success');
      if (current.status !== PaymentStatus.SUCCEEDED) {
        await tx.update(payments).set({ status: values.status, providerPaymentId: values.providerPaymentId, paymentMethod: values.paymentMethod, paidAt: values.paidAt, failureCode: null, updatedAt: values.updatedAt }).where(eq(payments.id, values.id));
        await tx.insert(paymentSuccessOutbox).values({ paymentId: values.id }).onConflictDoNothing();
        await this.audit.write(tx, { eventType: 'payment.status_changed', entityType: 'payment', entityId: values.id,
          relatedEntityType: values.payableType, relatedEntityId: values.payableId, provider: values.provider,
          previousStatus: current.status, newStatus: values.status });
      }
      if (webhook) await tx.insert(paymentWebhooks).values({ ...webhook, processedAt: new Date() }).onConflictDoNothing();
    });
  }

  findById(customerId: string, paymentId: string): Promise<Payment | null> {
    return this.findOne(
      and(eq(payments.id, paymentId), eq(payments.customerId, customerId)),
    );
  }

  findByIdempotencyKey(
    customerId: string,
    idempotencyKey: string,
  ): Promise<Payment | null> {
    return this.findOne(
      and(
        eq(payments.customerId, customerId),
        eq(payments.idempotencyKey, idempotencyKey),
      ),
    );
  }

  findByProviderOrderId(
    provider: string,
    providerOrderId: string,
  ): Promise<Payment | null> {
    return this.findOne(
      and(
        eq(payments.provider, provider),
        eq(payments.providerOrderId, providerOrderId),
      ),
    );
  }

  async findActiveForPayable(customerId: string, payableType: PaymentPayableType, payableId: string, now: Date): Promise<Payment | null> {
    const [record] = await this.database.select().from(payments).where(and(
      eq(payments.customerId, customerId),
      eq(payments.payableType, payableType),
      eq(payments.payableId, payableId),
      inArray(payments.status, [PaymentStatus.CREATING, PaymentStatus.PENDING, PaymentStatus.PROCESSING]),
      gt(payments.expiresAt, now),
    )).orderBy(desc(payments.createdAt)).limit(1);
    return record ? PaymentPersistenceMapper.toDomain(record) : null;
  }

  async recordWebhook(
    provider: string,
    eventKey: string,
    payload: Record<string, unknown>,
  ): Promise<boolean> {
    const inserted = await this.database
      .insert(paymentWebhooks)
      .values({ provider, eventKey, payload, processedAt: new Date() })
      .onConflictDoNothing()
      .returning({ id: paymentWebhooks.id });
    return inserted.length > 0;
  }

  private async findOne(
    where: ReturnType<typeof and>,
  ): Promise<Payment | null> {
    const [record] = await this.database
      .select()
      .from(payments)
      .where(where)
      .limit(1);
    return record ? PaymentPersistenceMapper.toDomain(record) : null;
  }

  private toInsert(payment: Payment): PaymentInsert {
    return {
      id: payment.id.toString(),
      customerId: payment.customerId,
      payableType: payment.payableType,
      payableId: payment.payableId,
      idempotencyKey: payment.idempotencyKey,
      status: payment.status,
      totalAmount: payment.amount.amount,
      currency: payment.amount.currency,
      provider: payment.provider,
      providerOrderId: payment.providerOrderId,
      providerPaymentId: payment.providerPaymentId,
      paymentMethod: payment.paymentMethod,
      paymentUrl: payment.paymentUrl,
      expiresAt: payment.expiresAt.toDate(),
      paidAt: payment.paidAt?.toDate() ?? null,
      failureCode: payment.failureCode,
      createdAt: payment.createdAt.toDate(),
      updatedAt: payment.updatedAt.toDate(),
    };
  }
}
