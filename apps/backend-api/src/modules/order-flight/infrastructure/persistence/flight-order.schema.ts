import {
  index,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { customers } from '../../../customers/infrastructure/persistence/customer.schema';
import {
  FlightOrderStatus,
  type FlightOrderPassengerSnapshot,
  type FlightOrderContact,
  type FlightOrderOfferSnapshot,
  type FlightOrderTravelerSelection,
  type FlightTicketIssueStatus,
} from '../../domain/flight-order.types';

export const flightOrderStatus = pgEnum('flight_order_status', [
  'draft',
  'booking',
  'booked',
  'payment_pending',
  'paid',
  'failed',
  'cancelled',
  'expired',
]);
export const flightOrders = pgTable(
  'flight_orders',
  {
    id: uuid('id').primaryKey(),
    customerId: uuid('customer_id')
      .notNull()
      .references(() => customers.id, { onDelete: 'restrict' }),
    offerId: uuid('offer_id').notNull(),
    idempotencyKey: varchar('idempotency_key', { length: 128 }).notNull(),
    status: flightOrderStatus('status').$type<FlightOrderStatus>().notNull(),
    provider: varchar('provider', { length: 32 }).notNull(),
    contact: jsonb('contact').$type<FlightOrderContact>().notNull(),
    travelers: jsonb('travelers')
      .$type<FlightOrderTravelerSelection[]>()
      .notNull(),
    offerSnapshot: jsonb('offer_snapshot')
      .$type<FlightOrderOfferSnapshot>()
      .notNull(),
    totalAmount: numeric('total_amount', { precision: 20, scale: 0 }).notNull(),
    currency: varchar('currency', { length: 3 }).notNull(),
    providerBookingToken: text('provider_booking_token'),
    recordLocator: varchar('record_locator', { length: 64 }),
    bookingExpiresAt: timestamp('booking_expires_at', { withTimezone: true }),
    providerStatus: varchar('provider_status', { length: 64 }),
    failureCode: varchar('failure_code', { length: 64 }),
    ticketIssueStatus: varchar('ticket_issue_status', { length: 24 })
      .$type<FlightTicketIssueStatus>()
      .notNull()
      .default('not_issued'),
    ticketNumbers: jsonb('ticket_numbers').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('flight_orders_customer_idempotency_unique').on(
      table.customerId,
      table.idempotencyKey,
    ),
    index('flight_orders_customer_created_idx').on(
      table.customerId,
      table.createdAt,
    ),
    index('flight_orders_status_idx').on(table.status),
  ],
);

export type FlightOrderRecord = typeof flightOrders.$inferSelect;

export const orderFlightPassangers = pgTable(
  'order_flight_passangers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    orderId: uuid('order_id').notNull().references(() => flightOrders.id, { onDelete: 'cascade' }),
    passengerType: varchar('passenger_type', { length: 16 }).$type<FlightOrderPassengerSnapshot['passengerType']>().notNull(),
    firstName: varchar('first_name', { length: 160 }).notNull(),
    lastName: varchar('last_name', { length: 160 }).notNull(),
    middleName: varchar('middle_name', { length: 160 }),
    gender: varchar('gender', { length: 16 }).notNull(),
    birthDate: varchar('birth_date', { length: 10 }).notNull(),
    citizenshipCountryCode: varchar('citizenship_country_code', { length: 2 }).notNull(),
    documentType: varchar('document_type', { length: 32 }).notNull(),
    documentNumberEncrypted: text('document_number_encrypted').notNull(),
    documentNumberIv: varchar('document_number_iv', { length: 24 }).notNull(),
    documentNumberAuthTag: varchar('document_number_auth_tag', { length: 24 }).notNull(),
    documentNumberLast4: varchar('document_number_last4', { length: 4 }).notNull(),
    issuingCountryCode: varchar('issuing_country_code', { length: 2 }).notNull(),
    issuedAt: varchar('issued_at', { length: 10 }),
    expiresAt: varchar('expires_at', { length: 10 }),
    firstNameLatin: varchar('first_name_latin', { length: 80 }).notNull(),
    lastNameLatin: varchar('last_name_latin', { length: 80 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [index('order_flight_passangers_order_idx').on(table.orderId)],
);

export type OrderFlightPassangerRecord = typeof orderFlightPassangers.$inferSelect;

export const flightBookingAttempts = pgTable('flight_booking_attempts', {
  customerId: uuid('customer_id').notNull().references(() => customers.id, { onDelete: 'restrict' }),
  idempotencyKey: varchar('idempotency_key', { length: 128 }).notNull(),
  requestHash: varchar('request_hash', { length: 64 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex('flight_booking_attempts_customer_key_unique').on(table.customerId, table.idempotencyKey)]);
