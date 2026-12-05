CREATE TABLE "app_settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"mobile_enabled" boolean DEFAULT true NOT NULL,
	"ttbooking_customer_name" varchar(160) DEFAULT '' NOT NULL,
	"ttbooking_customer_email" varchar(254) DEFAULT '' NOT NULL,
	"ttbooking_customer_country_code" varchar(3) DEFAULT '' NOT NULL,
	"ttbooking_customer_area_code" varchar(6) DEFAULT '' NOT NULL,
	"ttbooking_customer_phone_number" varchar(15) DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
