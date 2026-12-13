CREATE TABLE "order_reviews" (
	"type" varchar(16) NOT NULL,
	"order_id" uuid NOT NULL,
	"viewed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_reviews_type_order_id_pk" PRIMARY KEY("type","order_id")
);
