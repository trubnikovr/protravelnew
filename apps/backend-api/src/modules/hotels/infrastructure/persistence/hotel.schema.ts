import { index, integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { cities } from '../../../../core/submodules/reference/infrastructure/persistence/reference.schema';

export const hotels = pgTable('hotels', {
  id: uuid('id').defaultRandom().primaryKey(),
  cityId: uuid('city_id').notNull().references(() => cities.id, { onDelete: 'restrict' }),
  name: varchar('name', { length: 255 }).notNull(),
  stars: integer('stars'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('hotels_city_name_idx').on(table.cityId, table.name)]);
