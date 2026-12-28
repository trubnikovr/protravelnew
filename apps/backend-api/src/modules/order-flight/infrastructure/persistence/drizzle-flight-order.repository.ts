import { Inject, Injectable } from '@nestjs/common';
import { and, count, desc, eq, inArray, type SQL } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { BusinessAuditWriter } from '@modules/audit/application/business-audit.writer';
import type { FlightOrderRepository } from '../../application/flight-order.repository';
import type { FlightOrder } from '../../domain/flight-order';
import { FlightOrderPersistenceMapper } from './flight-order-persistence.mapper';
import { flightBookingAttempts, flightOrders, orderFlightPassangers, type FlightOrderRecord } from './flight-order.schema';

type FlightOrderInsert = typeof flightOrders.$inferInsert;
type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

@Injectable()
export class DrizzleFlightOrderRepository implements FlightOrderRepository {
  constructor(@Inject(DRIZZLE_DB) private readonly database: Database, private readonly audit: BusinessAuditWriter) {}

  async reserveBookingAttempt(customerId: string, key: string, requestHash: string, orderId: string, provider: string): Promise<boolean> {
    return this.database.transaction(async tx => {
      const inserted = await tx.insert(flightBookingAttempts)
        .values({ customerId, idempotencyKey: key, requestHash })
        .onConflictDoNothing().returning({ customerId: flightBookingAttempts.customerId });
      if (inserted.length) await this.audit.write(tx, { eventType: 'flight.booking.started', entityType: 'flight_order', entityId: orderId, actorType: 'customer', actorId: customerId, provider });
      return inserted.length === 1;
    });
  }

  async bookingAttemptHash(customerId: string, key: string): Promise<string | null> {
    const [attempt] = await this.database.select({ hash: flightBookingAttempts.requestHash })
      .from(flightBookingAttempts).where(and(eq(flightBookingAttempts.customerId, customerId), eq(flightBookingAttempts.idempotencyKey, key))).limit(1);
    return attempt?.hash ?? null;
  }

  async save(order: FlightOrder): Promise<void> {
    await this.database.transaction(async tx => {
      const [before] = await tx.select({ status: flightOrders.status, ticketIssueStatus: flightOrders.ticketIssueStatus }).from(flightOrders).where(eq(flightOrders.id, order.id.toString())).for('update');
      await tx.insert(flightOrders).values(this.toInsert(order)).onConflictDoUpdate({ target: flightOrders.id, set: this.toUpdate(order) });
      await tx.delete(orderFlightPassangers).where(eq(orderFlightPassangers.orderId, order.id.toString()));
      if (order.passengerSnapshots.length) await tx.insert(orderFlightPassangers).values(order.passengerSnapshots.map(passenger => ({ orderId: order.id.toString(), ...passenger })));
      await this.recordStatusChanges(tx, order, before);
    });
  }

  private async recordStatusChanges(tx: Transaction, order: FlightOrder, before?: Pick<FlightOrderRecord, 'status' | 'ticketIssueStatus'>) {
    if (!before || before.status !== order.status) await this.audit.write(tx, {
      eventType: before ? 'flight.booking.status_changed' : 'flight.booking.created', entityType: 'flight_order',
      entityId: order.id.toString(), provider: order.provider, previousStatus: before?.status ?? null, newStatus: order.status,
    });
    if (before && before.ticketIssueStatus !== order.ticketIssueStatus) await this.audit.write(tx, {
      eventType: 'flight.ticket.status_changed', entityType: 'flight_order', entityId: order.id.toString(), provider: order.provider,
      previousStatus: before.ticketIssueStatus, newStatus: order.ticketIssueStatus,
    });
  }

  findById(customerId: string, orderId: string): Promise<FlightOrder | null> {
    return this.findOne(
      and(
        eq(flightOrders.id, orderId),
        eq(flightOrders.customerId, customerId),
      ),
    );
  }

  async listByCustomer(customerId: string, page: number, limit: number) {
    const [records, total] = await Promise.all([
      this.listCustomerRecords(customerId, page, limit),
      this.countCustomerRecords(customerId),
    ]);
    return {
      items: await this.withPassengers(records),
      total,
    };
  }

  private listCustomerRecords(customerId: string, page: number, limit: number) {
    return this.database
      .select()
      .from(flightOrders)
      .where(eq(flightOrders.customerId, customerId))
      .orderBy(desc(flightOrders.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);
  }

  private async countCustomerRecords(customerId: string): Promise<number> {
    const [result] = await this.database
      .select({ total: count() })
      .from(flightOrders)
      .where(eq(flightOrders.customerId, customerId));
    return result.total;
  }

  findByOrderId(orderId: string): Promise<FlightOrder | null> {
    return this.findOne(eq(flightOrders.id, orderId));
  }

  findByIdempotencyKey(
    customerId: string,
    key: string,
  ): Promise<FlightOrder | null> {
    return this.findOne(
      and(
        eq(flightOrders.customerId, customerId),
        eq(flightOrders.idempotencyKey, key),
      ),
    );
  }

  private async findOne(where: SQL | undefined): Promise<FlightOrder | null> {
    const [record] = await this.database
      .select()
      .from(flightOrders)
      .where(where)
      .limit(1);
    return record ? (await this.withPassengers([record]))[0] : null;
  }

  private async withPassengers(records: FlightOrderRecord[]): Promise<FlightOrder[]> {
    if (!records.length) return [];
    const passengerRows = await this.database.select().from(orderFlightPassangers).where(inArray(orderFlightPassangers.orderId, records.map(record => record.id)));
    const byOrder = new Map<string, typeof passengerRows>();
    for (const row of passengerRows) byOrder.set(row.orderId, [...(byOrder.get(row.orderId) ?? []), row]);
    return records.map(record => FlightOrderPersistenceMapper.toDomain(record, byOrder.get(record.id) ?? []));
  }

  private toInsert(order: FlightOrder): FlightOrderInsert {
    return {
      ...this.identityColumns(order),
      ...this.businessColumns(order),
      ...this.bookingColumns(order),
      createdAt: order.createdAt.toDate(),
      updatedAt: order.updatedAt.toDate(),
    };
  }

  private identityColumns(order: FlightOrder) {
    return {
      id: order.id.toString(),
      customerId: order.customerId.toString(),
      offerId: order.offerId.toString(),
      idempotencyKey: order.idempotencyKey,
    };
  }

  private businessColumns(order: FlightOrder) {
    return {
      status: order.status,
      provider: order.provider,
      contact: order.contact,
      travelers: [...order.travelers],
      offerSnapshot: order.offerSnapshot,
      totalAmount: order.offerSnapshot.totalAmount,
      currency: order.offerSnapshot.currency,
    };
  }

  private bookingColumns(order: FlightOrder) {
    return {
      providerBookingToken: order.providerBookingToken,
      recordLocator: order.recordLocator,
      bookingExpiresAt: order.bookingExpiresAt?.toDate() ?? null,
      providerStatus: order.providerStatus,
      failureCode: order.failureCode,
      ticketIssueStatus: order.ticketIssueStatus,
      ticketNumbers: [...order.ticketNumbers],
    };
  }

  private toUpdate(order: FlightOrder): Partial<FlightOrderInsert> {
    return {
      status: order.status,
      offerSnapshot: order.offerSnapshot,
      totalAmount: order.offerSnapshot.totalAmount,
      ...this.bookingColumns(order),
      updatedAt: order.updatedAt.toDate(),
    };
  }
}
