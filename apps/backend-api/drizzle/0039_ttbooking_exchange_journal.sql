CREATE TABLE "ttbooking_exchange_log" (
  "id" uuid NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "request_id" text,
  "command" text NOT NULL,
  "state" text NOT NULL,
  "http_status" integer,
  "duration_ms" integer,
  "payload_ciphertext" text NOT NULL,
  "payload_iv" text NOT NULL,
  "payload_auth_tag" text NOT NULL,
  PRIMARY KEY ("created_at", "id")
) PARTITION BY RANGE ("created_at");
--> statement-breakpoint
CREATE INDEX "ttbooking_exchange_log_request_idx" ON "ttbooking_exchange_log" ("request_id", "created_at");
--> statement-breakpoint
CREATE INDEX "ttbooking_exchange_log_command_idx" ON "ttbooking_exchange_log" ("command", "created_at");
--> statement-breakpoint
CREATE TABLE "ttbooking_exchange_log_access" (
  "id" uuid PRIMARY KEY,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "exchange_id" uuid NOT NULL,
  "actor" text NOT NULL
);
--> statement-breakpoint
CREATE OR REPLACE FUNCTION maintain_ttbooking_exchange_partitions() RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  start_month date;
  end_month date;
  partition_name text;
  existing record;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('ttbooking_exchange_partitions'));
  FOR n IN 0..14 LOOP
    start_month := (date_trunc('month', now() AT TIME ZONE 'UTC') + (n || ' months')::interval)::date;
    end_month := (start_month + interval '1 month')::date;
    partition_name := 'ttbooking_exchange_log_' || to_char(start_month, 'YYYY_MM');
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I PARTITION OF ttbooking_exchange_log FOR VALUES FROM (%L) TO (%L)',
      partition_name, start_month::text || ' 00:00:00+00', end_month::text || ' 00:00:00+00');
  END LOOP;
  FOR existing IN
    SELECT child.relname AS name FROM pg_inherits i
    JOIN pg_class parent ON parent.oid = i.inhparent
    JOIN pg_class child ON child.oid = i.inhrelid
    JOIN pg_namespace ns ON ns.oid = parent.relnamespace
    JOIN pg_namespace child_ns ON child_ns.oid = child.relnamespace
    WHERE parent.relname = 'ttbooking_exchange_log' AND ns.nspname = current_schema()
      AND child_ns.nspname = ns.nspname
      AND child.relname ~ '^ttbooking_exchange_log_[0-9]{4}_(0[1-9]|1[0-2])$'
  LOOP
    start_month := to_date(right(existing.name, 7), 'YYYY_MM');
    IF start_month + interval '1 month' <= (now() AT TIME ZONE 'UTC') - interval '1 year' THEN
      EXECUTE format('DROP TABLE %I', existing.name);
    END IF;
  END LOOP;
END;
$$;
--> statement-breakpoint
SELECT maintain_ttbooking_exchange_partitions();
