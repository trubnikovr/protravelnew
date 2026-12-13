import { CurrencyCode } from '@shared/domain/enums';
import {
  DateTimeValueObject,
  EntityIdValueObject,
} from '@shared/domain/value-objects';
import { FlightOrder } from '../../domain/flight-order';
import type { FlightOrderPassengerSnapshot } from '../../domain/flight-order.types';
import type { FlightOrderRecord, OrderFlightPassangerRecord } from './flight-order.schema';

export class FlightOrderPersistenceMapper {
  static toDomain(record: FlightOrderRecord, passengers: OrderFlightPassangerRecord[] = []): FlightOrder {
    return FlightOrder.restore({
      ...this.identity(record),
      ...this.business(record),
      passengerSnapshots: this.passengerSnapshots(passengers),
      ...this.booking(record),
      ...this.timestamps(record),
    });
  }

  private static passengerSnapshots(rows: OrderFlightPassangerRecord[]): FlightOrderPassengerSnapshot[] {
    return rows.map(({ id, orderId, createdAt, ...snapshot }) => {
      void id;
      void orderId;
      void createdAt;
      return snapshot;
    });
  }

  private static identity(record: FlightOrderRecord) {
    return {
      id: EntityIdValueObject.fromString(record.id),
      customerId: EntityIdValueObject.fromString(record.customerId),
      offerId: EntityIdValueObject.fromString(record.offerId),
      idempotencyKey: record.idempotencyKey,
    };
  }

  private static business(record: FlightOrderRecord) {
    return {
      status: record.status,
      provider: record.provider,
      contact: record.contact,
      travelers: record.travelers,
      offerSnapshot: this.offerSnapshot(record),
    };
  }

  private static offerSnapshot(record: FlightOrderRecord) {
    return {
      ...record.offerSnapshot,
      totalAmount: record.totalAmount,
      currency: record.currency as CurrencyCode,
    };
  }

  private static booking(record: FlightOrderRecord) {
    return {
      providerBookingToken: record.providerBookingToken,
      recordLocator: record.recordLocator,
      bookingExpiresAt: record.bookingExpiresAt
        ? DateTimeValueObject.fromDate(record.bookingExpiresAt)
        : null,
      providerStatus: record.providerStatus,
      failureCode: record.failureCode,
      ticketIssueStatus: record.ticketIssueStatus,
      ticketNumbers: record.ticketNumbers,
    };
  }

  private static timestamps(record: FlightOrderRecord) {
    return {
      createdAt: DateTimeValueObject.fromDate(record.createdAt),
      updatedAt: DateTimeValueObject.fromDate(record.updatedAt),
    };
  }
}
