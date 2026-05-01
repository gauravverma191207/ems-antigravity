CREATE TYPE "public"."permission_effect" AS ENUM('allow', 'deny');--> statement-breakpoint
CREATE TABLE "access_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"description" text,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "access_profiles_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "access_profile_permissions" (
	"profile_id" uuid NOT NULL,
	"permission_key" varchar(120) NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "access_profile_permissions_profile_id_permission_key_pk" PRIMARY KEY("profile_id","permission_key")
);
--> statement-breakpoint
CREATE TABLE "user_access_profiles" (
	"user_id" uuid NOT NULL,
	"profile_id" uuid NOT NULL,
	"assigned_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_access_profiles_user_id_profile_id_pk" PRIMARY KEY("user_id","profile_id")
);
--> statement-breakpoint
CREATE TABLE "user_permission_overrides" (
	"user_id" uuid NOT NULL,
	"permission_key" varchar(120) NOT NULL,
	"effect" "permission_effect" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_permission_overrides_user_id_permission_key_pk" PRIMARY KEY("user_id","permission_key")
);
--> statement-breakpoint
ALTER TABLE "access_profile_permissions" ADD CONSTRAINT "access_profile_permissions_profile_id_access_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."access_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_access_profiles" ADD CONSTRAINT "user_access_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_access_profiles" ADD CONSTRAINT "user_access_profiles_profile_id_access_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."access_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_permission_overrides" ADD CONSTRAINT "user_permission_overrides_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "access_profiles_name_idx" ON "access_profiles" USING btree ("name");--> statement-breakpoint
CREATE INDEX "access_profile_permissions_key_idx" ON "access_profile_permissions" USING btree ("permission_key");--> statement-breakpoint
CREATE INDEX "user_access_profiles_user_idx" ON "user_access_profiles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_permission_overrides_key_idx" ON "user_permission_overrides" USING btree ("permission_key");
