import { boolean, integer, pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const appSettings = pgTable('app_settings', {
  id: integer('id').primaryKey(),
  companyAbout: text('company_about').notNull().default(''),
  mobileEnabled: boolean('mobile_enabled').notNull().default(true),
  mobileMinimumVersion: varchar('mobile_minimum_version', { length: 32 }).notNull().default(''),
  mobileCurrentVersion: varchar('mobile_current_version', { length: 32 }).notNull().default(''),
  mobileAndroidStoreUrl: varchar('mobile_android_store_url', { length: 2048 }).notNull().default(''),
  mobileIosStoreUrl: varchar('mobile_ios_store_url', { length: 2048 }).notNull().default(''),
  ttbookingCustomerName: varchar('ttbooking_customer_name', { length: 160 }).notNull().default(''),
  ttbookingCustomerEmail: varchar('ttbooking_customer_email', { length: 254 }).notNull().default(''),
  ttbookingCustomerCountryCode: varchar('ttbooking_customer_country_code', { length: 3 }).notNull().default(''),
  ttbookingCustomerAreaCode: varchar('ttbooking_customer_area_code', { length: 6 }).notNull().default(''),
  ttbookingCustomerPhoneNumber: varchar('ttbooking_customer_phone_number', { length: 15 }).notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
