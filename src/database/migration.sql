CREATE TABLE "users" (
  "id" serial PRIMARY KEY,
  "name" varchar(255) NOT NULL,
  "username" varchar(100) UNIQUE NOT NULL,
  "password_hash" varchar(255) NOT NULL,
  "is_admin" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz DEFAULT (now()),
  "updated_at" timestamptz DEFAULT (now())
);

CREATE TABLE "roles" (
  "id" serial PRIMARY KEY,
  "name" varchar(50) UNIQUE NOT NULL,
  "description" text
);

CREATE TABLE "user_roles" (
  "user_id" integer NOT NULL,
  "role_id" integer NOT NULL,
  PRIMARY KEY ("user_id", "role_id")
);

CREATE TABLE "menus" (
  "id" serial PRIMARY KEY,
  "name" varchar(100) NOT NULL,
  "url" varchar(255),
  "icon" varchar(50),
  "parent_id" integer,
  "created_at" timestamptz DEFAULT (now())
);

CREATE TABLE "role_menus" (
  "role_id" integer NOT NULL,
  "menu_id" integer NOT NULL,
  PRIMARY KEY ("role_id", "menu_id")
);

COMMENT ON COLUMN "users"."password_hash" IS 'Store hashed password, not plain text';

COMMENT ON COLUMN "users"."is_admin" IS 'Admin status (true=1, false=0)';

COMMENT ON COLUMN "roles"."name" IS 'e.g., Admin, Manager, Karyawan';

COMMENT ON COLUMN "menus"."parent_id" IS 'Self-reference for multi-level menu';

ALTER TABLE "user_roles" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id");

ALTER TABLE "user_roles" ADD FOREIGN KEY ("role_id") REFERENCES "roles" ("id");

ALTER TABLE "role_menus" ADD FOREIGN KEY ("role_id") REFERENCES "roles" ("id");

ALTER TABLE "role_menus" ADD FOREIGN KEY ("menu_id") REFERENCES "menus" ("id");

ALTER TABLE "menus" ADD FOREIGN KEY ("parent_id") REFERENCES "menus" ("id");
