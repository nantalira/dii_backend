-- Rollback: Drop initial tables
-- This file contains SQL to rollback the 001_create_initial_tables migration

-- Drop foreign key constraints first (if exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_user_roles_user_id') THEN
        ALTER TABLE "user_roles" DROP CONSTRAINT "fk_user_roles_user_id";
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_user_roles_role_id') THEN
        ALTER TABLE "user_roles" DROP CONSTRAINT "fk_user_roles_role_id";
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_role_menus_role_id') THEN
        ALTER TABLE "role_menus" DROP CONSTRAINT "fk_role_menus_role_id";
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_role_menus_menu_id') THEN
        ALTER TABLE "role_menus" DROP CONSTRAINT "fk_role_menus_menu_id";
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_menus_parent_id') THEN
        ALTER TABLE "menus" DROP CONSTRAINT "fk_menus_parent_id";
    END IF;
END $$;

-- Drop tables in reverse order
DROP TABLE IF EXISTS "role_menus";
DROP TABLE IF EXISTS "user_roles";
DROP TABLE IF EXISTS "menus";
DROP TABLE IF EXISTS "roles";
DROP TABLE IF EXISTS "users";
