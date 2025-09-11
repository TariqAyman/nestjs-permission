-- Migration for SQLite
-- Run this SQL in your SQLite database to create the permission tables

-- CreateTable: Permissions
CREATE TABLE "permissions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "guard_name" TEXT NOT NULL,
    "team_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable: Roles
CREATE TABLE "roles" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "guard_name" TEXT NOT NULL,
    "team_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable: Role-Permission Junction
CREATE TABLE "role_has_permissions" (
    "role_id" INTEGER NOT NULL,
    "permission_id" INTEGER NOT NULL,
    PRIMARY KEY ("role_id", "permission_id"),
    CONSTRAINT "role_has_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "role_has_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable: Model-Permission Relations
CREATE TABLE "model_has_permissions" (
    "permission_id" INTEGER NOT NULL,
    "model_type" TEXT NOT NULL,
    "model_id" INTEGER NOT NULL,
    "team_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("permission_id", "model_type", "model_id"),
    CONSTRAINT "model_has_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "model_has_permissions_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable: Model-Role Relations
CREATE TABLE "model_has_roles" (
    "role_id" INTEGER NOT NULL,
    "model_type" TEXT NOT NULL,
    "model_id" INTEGER NOT NULL,
    "team_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("role_id", "model_type", "model_id"),
    CONSTRAINT "model_has_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "model_has_roles_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable: Teams (Optional - only if enableTeams is true)
CREATE TABLE "teams" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create Indexes for Performance
CREATE INDEX "permissions_guard_name_idx" ON "permissions"("guard_name");
CREATE INDEX "permissions_team_id_idx" ON "permissions"("team_id");
CREATE UNIQUE INDEX "permission_unique" ON "permissions"("name", "guard_name", "team_id");

CREATE INDEX "roles_guard_name_idx" ON "roles"("guard_name");
CREATE INDEX "roles_team_id_idx" ON "roles"("team_id");
CREATE UNIQUE INDEX "role_unique" ON "roles"("name", "guard_name", "team_id");

CREATE INDEX "model_has_permissions_model_type_model_id_idx" ON "model_has_permissions"("model_type", "model_id");
CREATE INDEX "model_has_permissions_permission_id_idx" ON "model_has_permissions"("permission_id");
CREATE INDEX "model_has_permissions_team_id_idx" ON "model_has_permissions"("team_id");

CREATE INDEX "model_has_roles_model_type_model_id_idx" ON "model_has_roles"("model_type", "model_id");
CREATE INDEX "model_has_roles_role_id_idx" ON "model_has_roles"("role_id");
CREATE INDEX "model_has_roles_team_id_idx" ON "model_has_roles"("team_id");

CREATE UNIQUE INDEX "teams_name_key" ON "teams"("name");

-- Add Foreign Key Constraints for teams table
CREATE INDEX "permissions_team_id_fkey_idx" ON "permissions"("team_id");
CREATE INDEX "roles_team_id_fkey_idx" ON "roles"("team_id");
