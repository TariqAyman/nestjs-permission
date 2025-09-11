-- Migration for PostgreSQL
-- Run this SQL in your PostgreSQL database to create the permission tables

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable: Permissions
CREATE TABLE "public"."permissions" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "guard_name" TEXT NOT NULL,
    "team_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Roles  
CREATE TABLE "public"."roles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "guard_name" TEXT NOT NULL,
    "team_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Role-Permission Junction
CREATE TABLE "public"."role_has_permissions" (
    "role_id" INTEGER NOT NULL,
    "permission_id" INTEGER NOT NULL,

    CONSTRAINT "role_has_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable: Model-Permission Relations
CREATE TABLE "public"."model_has_permissions" (
    "permission_id" INTEGER NOT NULL,
    "model_type" TEXT NOT NULL,
    "model_id" INTEGER NOT NULL,
    "team_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_has_permissions_pkey" PRIMARY KEY ("permission_id","model_type","model_id")
);

-- CreateTable: Model-Role Relations
CREATE TABLE "public"."model_has_roles" (
    "role_id" INTEGER NOT NULL,
    "model_type" TEXT NOT NULL,
    "model_id" INTEGER NOT NULL,
    "team_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_has_roles_pkey" PRIMARY KEY ("role_id","model_type","model_id")
);

-- CreateTable: Teams (Optional - only if enableTeams is true)
CREATE TABLE "public"."teams" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- Create Indexes for Performance
CREATE INDEX "permissions_guard_name_idx" ON "public"."permissions"("guard_name");
CREATE INDEX "permissions_team_id_idx" ON "public"."permissions"("team_id");
CREATE UNIQUE INDEX "permissions_name_guard_name_team_id_key" ON "public"."permissions"("name", "guard_name", "team_id");

CREATE INDEX "roles_guard_name_idx" ON "public"."roles"("guard_name");
CREATE INDEX "roles_team_id_idx" ON "public"."roles"("team_id");
CREATE UNIQUE INDEX "roles_name_guard_name_team_id_key" ON "public"."roles"("name", "guard_name", "team_id");

CREATE INDEX "model_has_permissions_model_type_model_id_idx" ON "public"."model_has_permissions"("model_type", "model_id");
CREATE INDEX "model_has_permissions_permission_id_idx" ON "public"."model_has_permissions"("permission_id");
CREATE INDEX "model_has_permissions_team_id_idx" ON "public"."model_has_permissions"("team_id");

CREATE INDEX "model_has_roles_model_type_model_id_idx" ON "public"."model_has_roles"("model_type", "model_id");
CREATE INDEX "model_has_roles_role_id_idx" ON "public"."model_has_roles"("role_id");
CREATE INDEX "model_has_roles_team_id_idx" ON "public"."model_has_roles"("team_id");

CREATE UNIQUE INDEX "teams_name_key" ON "public"."teams"("name");

-- Add Foreign Key Constraints
ALTER TABLE "public"."permissions" ADD CONSTRAINT "permissions_team_id_fkey" 
    FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."roles" ADD CONSTRAINT "roles_team_id_fkey" 
    FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."role_has_permissions" ADD CONSTRAINT "role_has_permissions_role_id_fkey" 
    FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."role_has_permissions" ADD CONSTRAINT "role_has_permissions_permission_id_fkey" 
    FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."model_has_permissions" ADD CONSTRAINT "model_has_permissions_permission_id_fkey" 
    FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."model_has_permissions" ADD CONSTRAINT "model_has_permissions_team_id_fkey" 
    FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."model_has_roles" ADD CONSTRAINT "model_has_roles_role_id_fkey" 
    FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."model_has_roles" ADD CONSTRAINT "model_has_roles_team_id_fkey" 
    FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
