#!/usr/bin/env node

const Migration = require("./Migration");

const command = process.argv[2];
const args = process.argv.slice(3);

async function main() {
    try {
        switch (command) {
            case "migrate":
                await Migration.migrate();
                break;

            case "rollback":
                await Migration.rollback();
                break;

            case "refresh":
                await Migration.refresh();
                break;

            default:
                console.log("Usage:");
                console.log("  node migrate.js migrate          - Run all available migrations");
                console.log("  node migrate.js rollback         - Rollback all migrations");
                console.log("  node migrate.js refresh          - Rollback all migrations and re-run them");
                process.exit(1);
        }

        process.exit(0);
    } catch (error) {
        console.error("❌ Migration command failed:", error.message);
        process.exit(1);
    }
}

main();
