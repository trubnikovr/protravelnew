ALTER TABLE "tours" ADD COLUMN "hotels" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "tours" ADD COLUMN "restaurants" jsonb DEFAULT '[]'::jsonb NOT NULL;
--> statement-breakpoint
UPDATE "tours" SET "hotels" = jsonb_build_array("tour_package_details"."hotel_name") FROM "tour_package_details" WHERE "tours"."id" = "tour_package_details"."tour_id" AND length(trim("tour_package_details"."hotel_name")) > 0;
