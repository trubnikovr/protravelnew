CREATE TABLE "business_audit" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"event_type" varchar(100) NOT NULL,
	"entity_type" varchar(80) NOT NULL,
	"entity_id" uuid NOT NULL,
	"actor_type" varchar(20) NOT NULL,
	"actor_id" uuid,
	"provider" varchar(80),
	"result_code" varchar(100),
	"duration_ms" integer,
	"previous_status" varchar(80),
	"new_status" varchar(80),
	"request_id" varchar(128),
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "business_audit_occurred_at_id_pk" PRIMARY KEY("occurred_at","id")
) PARTITION BY RANGE ("occurred_at");
--> statement-breakpoint
CREATE INDEX "business_audit_entity_time_idx" ON "business_audit" USING btree ("entity_type","entity_id","occurred_at");--> statement-breakpoint
CREATE INDEX "business_audit_occurred_at_idx" ON "business_audit" USING btree ("occurred_at");
--> statement-breakpoint
CREATE OR REPLACE FUNCTION maintain_business_audit_partitions() RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  start_month date;
  end_month date;
  partition_name text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('business_audit_partitions'));
  FOR n IN 0..14 LOOP
    start_month := (date_trunc('month', now() AT TIME ZONE 'UTC') + (n || ' months')::interval)::date;
    end_month := (start_month + interval '1 month')::date;
    partition_name := 'business_audit_' || to_char(start_month, 'YYYY_MM');
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I PARTITION OF business_audit FOR VALUES FROM (%L) TO (%L)',
      partition_name, start_month::text || ' 00:00:00+00', end_month::text || ' 00:00:00+00');
  END LOOP;
END;
$$;
--> statement-breakpoint
SELECT maintain_business_audit_partitions();
--> statement-breakpoint
CREATE TABLE "business_audit_default" PARTITION OF "business_audit" DEFAULT;
