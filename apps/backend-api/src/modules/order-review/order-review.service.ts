import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Temporal } from '@js-temporal/polyfill';
import { and, count, desc, eq, gte, inArray, isNull, lt, sql } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { flightOrders } from '@modules/order-flight/infrastructure/persistence/flight-order.schema';
import { tourBookings } from '@modules/order-tour/infrastructure/persistence/tour-booking.schema';
import { orderReviews } from './infrastructure/order-review.schema';
import { paymentSuccessOutbox, payments } from '@modules/payments/infrastructure/persistence/payment.schema';
import { PaymentStatus } from '@modules/payments/domain/payment.types';

@Injectable()
export class OrderReviewService {
  constructor(@Inject(DRIZZLE_DB) private readonly db: Database, private readonly config: ConfigService) {}

  async today() {
    const timeZone = this.config.getOrThrow<string>('APP_TIME_ZONE');
    const start = Temporal.Now.zonedDateTimeISO(timeZone).startOfDay();
    const from = new Date(start.epochMilliseconds);
    const until = new Date(start.add({ days: 1 }).epochMilliseconds);
    const [flights, tours, paid] = await Promise.all([
      this.db.select({ value: count() }).from(flightOrders).where(and(gte(flightOrders.createdAt, from), lt(flightOrders.createdAt, until))),
      this.db.select({ value: count() }).from(tourBookings).where(and(gte(tourBookings.createdAt, from), lt(tourBookings.createdAt, until))),
      this.db.select({ currency: payments.currency, amount: sql<string>`sum(${payments.totalAmount})::text` }).from(payments)
        .where(and(eq(payments.status, PaymentStatus.SUCCEEDED), gte(payments.paidAt, from), lt(payments.paidAt, until))).groupBy(payments.currency),
    ]);
    return { flightOrders: flights[0].value, tourOrders: tours[0].value, paid, timeZone };
  }

  async counts() {
    const [flight] = await this.db.select({ total: count() }).from(flightOrders)
      .leftJoin(orderReviews, and(eq(orderReviews.orderId, flightOrders.id), eq(orderReviews.type, 'flight')))
      .where(isNull(orderReviews.orderId));
    const [tour] = await this.db.select({ total: count() }).from(tourBookings)
      .leftJoin(orderReviews, and(eq(orderReviews.orderId, tourBookings.id), eq(orderReviews.type, 'tour')))
      .where(isNull(orderReviews.orderId));
    return { flight: flight.total, tour: tour.total };
  }

  async transactions(page: number, limit: number, status?: PaymentStatus) {
    const where = status ? eq(payments.status, status) : undefined;
    const [rows, totals] = await Promise.all([
      this.db.select({ id: payments.id, customerId: payments.customerId, payableType: payments.payableType,
        payableId: payments.payableId, status: payments.status, totalAmount: payments.totalAmount,
        currency: payments.currency, provider: payments.provider, providerPaymentId: payments.providerPaymentId,
        paymentMethod: payments.paymentMethod, paidAt: payments.paidAt, createdAt: payments.createdAt,
        failureCode: payments.failureCode, fulfillmentProcessedAt: paymentSuccessOutbox.processedAt,
        fulfillmentAttempts: paymentSuccessOutbox.attempts,
      }).from(payments).leftJoin(paymentSuccessOutbox, eq(paymentSuccessOutbox.paymentId, payments.id))
        .where(where).orderBy(desc(payments.createdAt)).limit(limit).offset((page - 1) * limit),
      this.db.select({ total: count() }).from(payments).where(where),
    ]);
    return { items: rows.map(row => ({ ...row, createdAt: row.createdAt.toISOString(), paidAt: row.paidAt?.toISOString() ?? null, fulfillmentProcessedAt: row.fulfillmentProcessedAt?.toISOString() ?? null })), total: totals[0].total };
  }

  async listFlights(page: number, limit: number, onlyNew: boolean) {
    const rows = await this.db.select({
      id: flightOrders.id, customerId: flightOrders.customerId, status: flightOrders.status,
      contact: flightOrders.contact, offer: flightOrders.offerSnapshot, createdAt: flightOrders.createdAt,
      recordLocator: flightOrders.recordLocator, bookingExpiresAt: flightOrders.bookingExpiresAt,
      ticketIssueStatus: flightOrders.ticketIssueStatus, ticketNumbers: flightOrders.ticketNumbers,
      providerManagementAvailable: sql<boolean>`${flightOrders.providerBookingToken} IS NOT NULL`,
      viewedAt: orderReviews.viewedAt,
    }).from(flightOrders).leftJoin(orderReviews, and(eq(orderReviews.orderId, flightOrders.id), eq(orderReviews.type, 'flight')))
      .where(onlyNew ? isNull(orderReviews.orderId) : undefined)
      .orderBy(desc(flightOrders.createdAt)).limit(limit).offset((page - 1) * limit);
    const [total] = await this.db.select({ total: count() }).from(flightOrders)
      .leftJoin(orderReviews, and(eq(orderReviews.orderId, flightOrders.id), eq(orderReviews.type, 'flight')))
      .where(onlyNew ? isNull(orderReviews.orderId) : undefined);
    return { items: rows.map(row => ({
      id: row.id, customerId: row.customerId, status: row.status,
      customerName: row.contact.name, customerEmail: row.contact.email ?? null,
      customerPhone: [row.contact.countryCode, row.contact.areaCode, row.contact.phone].filter(Boolean).join(' '),
      carrier: row.offer.carrierName || row.offer.carrierCode,
      departure: (row.offer.itineraries[0] as { segments?: Array<{ departureLocal?: string }> } | undefined)?.segments?.[0]?.departureLocal ?? null,
      route: row.offer.itineraries.map(itinerary => {
        const segments = (itinerary as { segments?: Array<{ origin?: { code?: string }; destination?: { code?: string } }> })?.segments;
        return segments?.length ? `${segments[0].origin?.code ?? '—'} → ${segments[segments.length - 1].destination?.code ?? '—'}` : '';
      }).filter(Boolean).join(' / '),
      totalAmount: row.offer.totalAmount, currency: row.offer.currency,
      createdAt: row.createdAt.toISOString(), recordLocator: row.recordLocator,
      bookingExpiresAt: row.bookingExpiresAt?.toISOString() ?? null,
      ticketIssueStatus: row.ticketIssueStatus, ticketNumbers: row.ticketNumbers,
      providerManagementAvailable: row.providerManagementAvailable, isNew: row.viewedAt === null,
    })), total: total.total };
  }

  async markViewed(type: 'flight' | 'tour', id: string) {
    const table = type === 'flight' ? flightOrders : tourBookings;
    const [found] = await this.db.select({ id: table.id }).from(table).where(eq(table.id, id)).limit(1);
    if (!found) throw new NotFoundException();
    await this.db.insert(orderReviews).values({ type, orderId: id }).onConflictDoNothing();
    return { viewed: true };
  }

  async tourNewIds(ids: string[]) {
    if (!ids.length) return [];
    const records = await this.db.select({ id: tourBookings.id }).from(tourBookings)
      .leftJoin(orderReviews, and(eq(orderReviews.orderId, tourBookings.id), eq(orderReviews.type, 'tour')))
      .where(and(inArray(tourBookings.id, ids), isNull(orderReviews.orderId)));
    return records.map(row => row.id);
  }
}
