CREATE TYPE "public"."seat" AS ENUM('confirmed', 'waitlisted');--> statement-breakpoint
CREATE TABLE "cohorts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"title" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"status" "seat" NOT NULL,
	"cohort_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "learners" ADD CONSTRAINT "learners_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cohorts_user_id_index" ON "cohorts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "learners_user_id_cohort_id_index" ON "learners" USING btree ("user_id","cohort_id");