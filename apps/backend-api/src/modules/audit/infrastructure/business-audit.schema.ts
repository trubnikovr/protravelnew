import { index, integer, pgTable, primaryKey, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const businessAudit = pgTable('business_audit', {
  id: uuid('id').defaultRandom().notNull(),
  eventType: varchar('event_type', { length: 100 }).notNull(),
  entityType: varchar('entity_type', { length: 80 }).notNull(),
  entityId: uuid('entity_id').notNull(),
  relatedEntityType: varchar('related_entity_type', { length: 80 }),
  relatedEntityId: uuid('related_entity_id'),
  actorType: varchar('actor_type', { length: 20 }).notNull(),
  actorId: uuid('actor_id'),
  provider: varchar('provider', { length: 80 }),
  resultCode: varchar('result_code', { length: 100 }),
  durationMs: integer('duration_ms'),
  previousStatus: varchar('previous_status', { length: 80 }),
  newStatus: varchar('new_status', { length: 80 }),
  requestId: varchar('request_id', { length: 128 }),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.occurredAt, table.id] }),
  index('business_audit_entity_time_idx').on(table.entityType, table.entityId, table.occurredAt),
  index('business_audit_occurred_at_idx').on(table.occurredAt),
  index('business_audit_actor_time_idx').on(table.actorId, table.occurredAt),
  index('business_audit_request_time_idx').on(table.requestId, table.occurredAt),
  index('business_audit_related_time_idx').on(table.relatedEntityId, table.occurredAt),
]);
