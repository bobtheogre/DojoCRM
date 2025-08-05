ALTER TABLE "users" ADD COLUMN "stack_auth_id" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_stack_auth_id_unique" UNIQUE("stack_auth_id");