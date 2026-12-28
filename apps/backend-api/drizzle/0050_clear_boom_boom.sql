ALTER TABLE "business_audit" ADD COLUMN "related_entity_type" varchar(80);--> statement-breakpoint
ALTER TABLE "business_audit" ADD COLUMN "related_entity_id" uuid;--> statement-breakpoint
CREATE INDEX "business_audit_related_time_idx" ON "business_audit" USING btree ("related_entity_id","occurred_at");