-- Migration: Create initial tables
-- Created: 2025-08-31

-- Create users table
CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY,
  "name" varchar(255) NOT NULL,
  "username" varchar(100) UNIQUE NOT NULL,
  "password_hash" varchar(255) NOT NULL,
  "is_admin" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz DEFAULT (now())
);

-- Create roles table
CREATE TABLE IF NOT EXISTS "roles" (
  "id" serial PRIMARY KEY,
  "name" varchar(50) UNIQUE NOT NULL,
  "description" text
);

-- Create user_roles table
CREATE TABLE IF NOT EXISTS "user_roles" (
  "user_id" integer NOT NULL,
  "role_id" integer NOT NULL,
  PRIMARY KEY ("user_id", "role_id")
);

-- Create menus table
CREATE TABLE IF NOT EXISTS "menus" (
  "id" serial PRIMARY KEY,
  "name" varchar(100) NOT NULL,
  "url" varchar(255),
  "icon" varchar(50),
  "parent_id" integer,
  "created_at" timestamptz DEFAULT (now())
);

-- Create role_menus table
CREATE TABLE IF NOT EXISTS "role_menus" (
  "role_id" integer NOT NULL,
  "menu_id" integer NOT NULL,
  PRIMARY KEY ("role_id", "menu_id")
);

-- Add comments
COMMENT ON COLUMN "users"."password_hash" IS 'Store hashed password, not plain text';
COMMENT ON COLUMN "users"."is_admin" IS 'Admin status (true=1, false=0)';
COMMENT ON COLUMN "roles"."name" IS 'e.g., Admin, Manager, Karyawan';
COMMENT ON COLUMN "menus"."parent_id" IS 'Self-reference for multi-level menu';

-- Add foreign key constraints (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_user_roles_user_id') THEN
        ALTER TABLE "user_roles" ADD CONSTRAINT "fk_user_roles_user_id" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_user_roles_role_id') THEN
        ALTER TABLE "user_roles" ADD CONSTRAINT "fk_user_roles_role_id" FOREIGN KEY ("role_id") REFERENCES "roles" ("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_role_menus_role_id') THEN
        ALTER TABLE "role_menus" ADD CONSTRAINT "fk_role_menus_role_id" FOREIGN KEY ("role_id") REFERENCES "roles" ("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_role_menus_menu_id') THEN
        ALTER TABLE "role_menus" ADD CONSTRAINT "fk_role_menus_menu_id" FOREIGN KEY ("menu_id") REFERENCES "menus" ("id") ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_menus_parent_id') THEN
        ALTER TABLE "menus" ADD CONSTRAINT "fk_menus_parent_id" FOREIGN KEY ("parent_id") REFERENCES "menus" ("id") ON DELETE SET NULL;
    END IF;
END $$;
