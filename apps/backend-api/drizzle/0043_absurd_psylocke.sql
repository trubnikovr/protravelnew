CREATE TABLE "payment_success_outbox" (
	"payment_id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_error" varchar(255)
);
--> statement-breakpoint
ALTER TABLE "payment_success_outbox" ADD CONSTRAINT "payment_success_outbox_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_success_outbox_pending_idx" ON "payment_success_outbox" USING btree ("processed_at","created_at");