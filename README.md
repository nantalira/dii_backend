# DII Backend Setup Instructions

Panduan lengkap untuk setup sistem backend DII (Employee Access Management System) dari awal hingga siap digunakan.

## Prerequisites

-   Node.js (v14 or higher)
-   PostgreSQL (v12 or higher)
-   npm atau yarn

## ER Diagram

https://dbdiagram.io/d/DII-685ff456f413ba35084eca17

## Mockup Design

https://www.figma.com/design/b2xPFBS8l94dFAJHqkTRjT/DII-Mockup?node-id=0-1&t=GMhRBhtRqet6NZoB-1

## 1. Installation

Clone repository dan install dependencies:

```bash
git clone <repository-url>
cd dii_backend
npm install
```

## 2. Environment Configuration

1. Copy environment template:

    ```bash
    cp .env.example .env
    ```

2. Update file `.env` dengan konfigurasi database Anda:

    ```env
    PORT=3000
    DB_HOST=localhost
    DB_PORT=5432
    DB_NAME=dii_backend
    DB_USER=postgres
    DB_PASSWORD=your_password
    JWT_SECRET=your-super-secret-jwt-key-here
    NODE_ENV=development
    ```

## 3. Database Setup

### Step 1: Create Database

Buat database PostgreSQL:

```sql
CREATE DATABASE dii_backend;
```

### Step 2: Run Migrations

Jalankan migrations untuk membuat struktur tabel:

```bash
npm run migrate
```

Migrations akan membuat tabel-tabel berikut:

-   `users` - Data pengguna
-   `roles` - Data role/peran
-   `menus` - Data menu sistem
-   `user_roles` - Relasi user dengan role
-   `role_menus` - Relasi role dengan menu

### Step 3: Seed Database

Isi database dengan data awal:

```bash
npm run seed
```

Atau untuk fresh seeding (truncate + seed):

```bash
npm run seed:fresh
```

Seeder akan membuat:

-   **Default Admin**: username: `admin`, password: `admin123`
-   **Sample User**: username: `johndoe`, password: `john123`
-   **Sample Roles**: Admin, Manager, Developer, Karyawan
-   **Sample Menus**: Dashboard, User Management, Reports, dll
-   **Role Assignments**: User dengan multiple roles
-   **Menu Permissions**: Assignment menu ke role

## 4. Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

### API Documentation

Akses dokumentasi Swagger di: `http://localhost:3000/api-docs`

## 5. Database Management

### Migration Commands

```bash
# Jalankan semua migration yang pending
npm run migrate

# Rollback migration terakhir
npm run migrate:rollback

# Rollback multiple migrations
node src/database/migrate.js rollback 3

# Refresh database (rollback all + re-run)
npm run migrate:refresh
```

### Seeder Commands

```bash
# Jalankan seeder (tambah data sample)
npm run seed

# Fresh seeding (truncate tables + re-seed)
npm run seed:fresh
```

## 6. API Endpoints

#### Authentication

-   `POST /api/auth/login` - User login
-   `POST /api/auth/select-role` - Select role (for multi-role users)
-   `GET /api/auth/select-role` - Get available roles

#### Menu Management

-   `GET /api/menus` - Get user menus based on role

#### Admin Endpoints (Requires Admin Role)

**User Management:**

-   `GET /api/admin/users` - Get all users
-   `GET /api/admin/users/:id` - Get user by ID
-   `POST /api/admin/users` - Create new user
-   `PUT /api/admin/users/:id` - Update user (name, username, roles only)
-   `DELETE /api/admin/users/:id` - Delete user

**Role Management:**

-   `GET /api/admin/roles` - Get all roles
-   `GET /api/admin/roles/:id` - Get role by ID
-   `POST /api/admin/roles` - Create new role
-   `PUT /api/admin/roles/:id` - Update role
-   `DELETE /api/admin/roles/:id` - Delete role

**Menu Management:**

-   `GET /api/admin/menus` - Get all menus
-   `GET /api/admin/menus/:id` - Get menu by ID
-   `POST /api/admin/menus` - Create new menu
-   `PUT /api/admin/menus/:id` - Update menu
-   `DELETE /api/admin/menus/:id` - Delete menu

## 7. Available Scripts

-   `npm start` - Start production server
-   `npm run dev` - Start development server with nodemon
-   `npm run migrate` - Run database migrations
-   `npm run migrate:rollback` - Rollback migrations
-   `npm run migrate:refresh` - Refresh database
-   `npm run seed` - Seed database with initial data
-   `npm run seed:fresh` - Fresh seeding (truncate + seed)

## 8. Environment Variables

| Variable    | Description        | Default     |
| ----------- | ------------------ | ----------- |
| PORT        | Server port        | 3000        |
| DB_HOST     | Database host      | localhost   |
| DB_PORT     | Database port      | 5432        |
| DB_NAME     | Database name      | dii_backend |
| DB_USER     | Database user      | postgres    |
| DB_PASSWORD | Database password  | -           |
| JWT_SECRET  | JWT signing secret | -           |
| NODE_ENV    | Environment        | development |
