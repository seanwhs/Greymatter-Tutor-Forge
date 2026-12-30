CREATE TYPE "public"."cohort_status" AS ENUM('recruiting', 'open', 'full', 'archived');--> statement-breakpoint
CREATE TYPE "public"."hw_status" AS ENUM('assigned', 'submitted', 'checked', 'returned');--> statement-breakpoint
CREATE TYPE "public"."org_role" AS ENUM('owner', 'admin', 'tutor');--> statement-breakpoint
CREATE TABLE "attendance" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"learner_id" uuid NOT NULL,
	"present" boolean DEFAULT true NOT NULL,
	"note" text
);
--> statement-breakpoint
CREATE TABLE "homework" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"cohort_id" uuid NOT NULL,
	"session_id" uuid,
	"title" text NOT NULL,
	"description" text,
	"due_on" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "homework_completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"homework_id" uuid NOT NULL,
	"learner_id" uuid NOT NULL,
	"status" "hw_status" DEFAULT 'assigned' NOT NULL,
	"note" text,
	"submitted_at" timestamp,
	"checked_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "materials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"cohort_id" uuid NOT NULL,
	"title" text NOT NULL,
	"url" text,
	"kind" text DEFAULT 'link',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "org_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"role" "org_role" DEFAULT 'tutor' NOT NULL,
	"display_name" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"invite_code" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parent_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"token" text NOT NULL,
	"label" text,
	"expires_at" timestamp,
	"last_accessed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reminder_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"cohort_id" uuid,
	"learner_id" uuid,
	"channel" text DEFAULT 'whatsapp' NOT NULL,
	"event" text NOT NULL,
	"payload" text,
	"status" text DEFAULT 'queued' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"cohort_id" uuid NOT NULL,
	"title" text NOT NULL,
	"held_on" text NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "webhook_endpoints" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"org_id" uuid,
	"url" text NOT NULL,
	"secret" text,
	"events" text DEFAULT 'session.reminder,homework.due,class.opened' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "org_id" uuid;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "subject" text;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "level" text;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "meeting_link" text;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "schedule_note" text;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "status" "cohort_status" DEFAULT 'recruiting' NOT NULL;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "floor" integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "cap" integer DEFAULT 10 NOT NULL;--> statement-breakpoint
ALTER TABLE "cohorts" ADD COLUMN "starts_on" text;--> statement-breakpoint
ALTER TABLE "learners" ADD COLUMN "contact" text;--> statement-breakpoint
ALTER TABLE "learners" ADD COLUMN "parent_name" text;--> statement-breakpoint
ALTER TABLE "learners" ADD COLUMN "parent_contact" text;--> statement-breakpoint
ALTER TABLE "learners" ADD COLUMN "notes" text;--> statement-breakpoint
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "homework" ADD CONSTRAINT "homework_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "homework" ADD CONSTRAINT "homework_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "homework_completions" ADD CONSTRAINT "homework_completions_homework_id_homework_id_fk" FOREIGN KEY ("homework_id") REFERENCES "public"."homework"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "homework_completions" ADD CONSTRAINT "homework_completions_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "materials" ADD CONSTRAINT "materials_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "org_members" ADD CONSTRAINT "org_members_org_id_organizations_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parent_links" ADD CONSTRAINT "parent_links_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminder_log" ADD CONSTRAINT "reminder_log_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminder_log" ADD CONSTRAINT "reminder_log_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webhook_endpoints" ADD CONSTRAINT "webhook_endpoints_org_id_organizations_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attendance_session_id_index" ON "attendance" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "attendance_learner_id_index" ON "attendance" USING btree ("learner_id");--> statement-breakpoint
CREATE INDEX "homework_user_id_cohort_id_index" ON "homework" USING btree ("user_id","cohort_id");--> statement-breakpoint
CREATE INDEX "homework_session_id_index" ON "homework" USING btree ("session_id");--> statement-breakpoint
CREATE UNIQUE INDEX "homework_completions_homework_id_learner_id_index" ON "homework_completions" USING btree ("homework_id","learner_id");--> statement-breakpoint
CREATE INDEX "homework_completions_learner_id_index" ON "homework_completions" USING btree ("learner_id");--> statement-breakpoint
CREATE INDEX "materials_user_id_cohort_id_index" ON "materials" USING btree ("user_id","cohort_id");--> statement-breakpoint
CREATE UNIQUE INDEX "org_members_org_id_user_id_index" ON "org_members" USING btree ("org_id","user_id");--> statement-breakpoint
CREATE INDEX "org_members_user_id_index" ON "org_members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_slug_index" ON "organizations" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_invite_code_index" ON "organizations" USING btree ("invite_code");--> statement-breakpoint
CREATE UNIQUE INDEX "parent_links_token_index" ON "parent_links" USING btree ("token");--> statement-breakpoint
CREATE INDEX "parent_links_learner_id_index" ON "parent_links" USING btree ("learner_id");--> statement-breakpoint
CREATE INDEX "reminder_log_user_id_index" ON "reminder_log" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "reminder_log_cohort_id_index" ON "reminder_log" USING btree ("cohort_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_cohort_id_index" ON "sessions" USING btree ("user_id","cohort_id");--> statement-breakpoint
CREATE INDEX "webhook_endpoints_user_id_index" ON "webhook_endpoints" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "webhook_endpoints_org_id_index" ON "webhook_endpoints" USING btree ("org_id");--> statement-breakpoint
ALTER TABLE "cohorts" ADD CONSTRAINT "cohorts_org_id_organizations_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cohorts_user_id_status_index" ON "cohorts" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "cohorts_org_id_index" ON "cohorts" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "learners_cohort_id_status_index" ON "learners" USING btree ("cohort_id","status");