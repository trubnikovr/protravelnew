ALTER TABLE "app_settings" ADD COLUMN "mobile_minimum_version" varchar(32) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "app_settings" ADD COLUMN "mobile_current_version" varchar(32) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "app_settings" ADD COLUMN "mobile_android_store_url" varchar(2048) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "app_settings" ADD COLUMN "mobile_ios_store_url" varchar(2048) DEFAULT '' NOT NULL;