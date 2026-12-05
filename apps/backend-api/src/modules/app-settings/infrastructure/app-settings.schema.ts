import { boolean, integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';

export const appSettings = pgTable('app_settings', {
  id: integer('id').primaryKey(),
  mobileEnabled: boolean('mobile_enabled').notNull().default(true),
  ttbookingCustomerName: varchar('ttbooking_customer_name', { length: 160 }).notNull().default(''),
  ttbookingCustomerEmail: varchar('ttbooking_customer_email', { length: 254 }).notNull().default(''),
  ttbookingCustomerCountryCode: varchar('ttbooking_customer_country_code', { length: 3 }).notNull().default(''),
  ttbookingCustomerAreaCode: varchar('ttbooking_customer_area_code', { length: 6 }).notNull().default(''),
  ttbookingCustomerPhoneNumber: varchar('ttbooking_customer_phone_number', { length: 15 }).notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
