import { pgTable, primaryKey, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const orderReviews = pgTable('order_reviews', {
  type: varchar('type', { length: 16 }).notNull(),
  orderId: uuid('order_id').notNull(),
  viewedAt: timestamp('viewed_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [primaryKey({ columns: [table.type, table.orderId] })]);
