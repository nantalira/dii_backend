const fs = require("fs");
const path = require("path");
const pool = require("../config/database");

class Migration {
    static async getAvailableMigrations() {
        const migrationsDir = path.join(__dirname, "migrations");

        if (!fs.existsSync(migrationsDir)) {
            console.log("✓ No migrations directory found");
            return [];
        }

        const files = fs.readdirSync(migrationsDir);

        return files
            .filter((file) => file.endsWith(".sql") && !file.endsWith("_rollback.sql"))
            .map((file) => file.replace(".sql", ""))
            .sort();
    }

    static async executeMigration(migrationName) {
        const migrationPath = path.join(__dirname, "migrations", `${migrationName}.sql`);

        if (!fs.existsSync(migrationPath)) {
            throw new Error(`Migration file not found: ${migrationPath}`);
        }

        const sql = fs.readFileSync(migrationPath, "utf8");
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Execute migration SQL
            await client.query(sql);

            await client.query("COMMIT");
            console.log(`✓ Executed migration: ${migrationName}`);
        } catch (error) {
            await client.query("ROLLBACK");
            console.error(`✗ Error executing migration ${migrationName}:`, error.message);
            throw error;
        } finally {
            client.release();
        }
    }

    static async rollbackMigration(migrationName) {
        const rollbackPath = path.join(__dirname, "migrations", `${migrationName}_rollback.sql`);

        if (!fs.existsSync(rollbackPath)) {
            throw new Error(`Rollback file not found: ${rollbackPath}`);
        }

        const sql = fs.readFileSync(rollbackPath, "utf8");
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Execute rollback SQL
            await client.query(sql);

            await client.query("COMMIT");
            console.log(`✓ Rolled back migration: ${migrationName}`);
        } catch (error) {
            await client.query("ROLLBACK");
            console.error(`✗ Error rolling back migration ${migrationName}:`, error.message);
            throw error;
        } finally {
            client.release();
        }
    }

    static async migrate() {
        console.log("🔄 Running migrations...");

        try {
            const available = await this.getAvailableMigrations();

            if (available.length === 0) {
                console.log("✓ No migrations found");
                return;
            }

            console.log(`📋 Found ${available.length} migration(s):`);
            available.forEach((migration) => console.log(`   - ${migration}`));

            for (const migration of available) {
                await this.executeMigration(migration);
            }

            console.log("✅ All migrations completed successfully!");
        } catch (error) {
            console.error("❌ Migration failed:", error.message);
            process.exit(1);
        }
    }

    static async rollback() {
        console.log("🔄 Rolling back all tables...");

        try {
            const available = await this.getAvailableMigrations();

            if (available.length === 0) {
                console.log("✓ No migrations to rollback");
                return;
            }

            // Rollback in reverse order
            const toRollback = [...available].reverse();

            console.log(`📋 Rolling back ${toRollback.length} migration(s):`);
            toRollback.forEach((migration) => console.log(`   - ${migration}`));

            for (const migration of toRollback) {
                await this.rollbackMigration(migration);
            }

            console.log("✅ Rollback completed successfully!");
        } catch (error) {
            console.error("❌ Rollback failed:", error.message);
            process.exit(1);
        }
    }

    static async refresh() {
        console.log("🔄 Refreshing database (rollback all + migrate)...");

        try {
            console.log("📋 Rolling back all migrations...");
            await this.rollback();

            console.log("📋 Running all migrations...");
            await this.migrate();

            console.log("✅ Database refresh completed successfully!");
        } catch (error) {
            console.error("❌ Database refresh failed:", error.message);
            process.exit(1);
        }
    }
}

module.exports = Migration;
