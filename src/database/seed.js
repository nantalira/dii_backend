#!/usr/bin/env node

const Seeder = require("./seeder");

const command = process.argv[2];

async function main() {
    try {
        switch (command) {
            case "seed":
            case undefined:
                await Seeder.seed();
                break;

            case "fresh":
                await Seeder.fresh();
                break;

            default:
                console.log("Usage:");
                console.log("  node seed.js [seed]  - Run all seeders");
                console.log("  node seed.js fresh   - Truncate tables and re-seed");
                process.exit(1);
        }

        process.exit(0);
    } catch (error) {
        console.error("❌ Seeder command failed:", error.message);
        process.exit(1);
    }
}

main();
