CREATE TABLE "order_flight_passangers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"passenger_type" varchar(16) NOT NULL,
	"first_name" varchar(160) NOT NULL,
	"last_name" varchar(160) NOT NULL,
	"middle_name" varchar(160),
	"gender" varchar(16) NOT NULL,
	"birth_date" varchar(10) NOT NULL,
	"citizenship_country_code" varchar(2) NOT NULL,
	"document_type" varchar(32) NOT NULL,
	"document_number_encrypted" text NOT NULL,
	"document_number_iv" varchar(24) NOT NULL,
	"document_number_auth_tag" varchar(24) NOT NULL,
	"document_number_last4" varchar(4) NOT NULL,
	"issuing_country_code" varchar(2) NOT NULL,
	"issued_at" varchar(10),
	"expires_at" varchar(10),
	"first_name_latin" varchar(80) NOT NULL,
	"last_name_latin" varchar(80) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "order_flight_passangers" ADD CONSTRAINT "order_flight_passangers_order_id_flight_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."flight_orders"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "order_flight_passangers_order_idx" ON "order_flight_passangers" USING btree ("order_id");
