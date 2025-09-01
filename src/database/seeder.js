const bcrypt = require("bcryptjs");
const pool = require("../config/database");

async function seedDatabase() {
    console.log("Starting database seeding...");

    try {
        // Seed Roles
        console.log("Seeding roles...");

        const roles = [
            { id: 1, name: "Admin", description: "System administrator with full access" },
            { id: 2, name: "Manager", description: "Manager role with management access" },
            { id: 3, name: "Developer", description: "Developer role with development access" },
            { id: 4, name: "Tester", description: "Tester role with testing access" },
        ];

        for (const role of roles) {
            await pool.query("INSERT INTO roles (id, name, description) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING", [role.id, role.name, role.description]);
        }

        // Seed Menus
        console.log("Seeding menus...");

        const menus = [
            { id: 1, name: "Dashboard", url: "/dashboard", icon: "dashboard", parent_id: null },
            { id: 2, name: "User Management", url: "/users", icon: "users", parent_id: null },
            { id: 3, name: "Menu Management", url: "/menus", icon: "menu", parent_id: null },
            { id: 4, name: "Role Management", url: "/roles", icon: "roles", parent_id: null },
            { id: 5, name: "Report", url: "/reports", icon: "report", parent_id: null },
            { id: 6, name: "Developer", url: "/reports/developer", icon: null, parent_id: 5 },
            { id: 7, name: "Tester", url: "/reports/tester", icon: null, parent_id: 5 },
            { id: 8, name: "Development", url: "/development", icon: "development", parent_id: null },
            { id: 9, name: "Design", url: "/development/design", icon: null, parent_id: 8 },
            { id: 10, name: "Implementation", url: "/development/implementation", icon: null, parent_id: 8 },
        ];

        for (const menu of menus) {
            await pool.query("INSERT INTO menus (id, name, url, icon, parent_id) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING", [menu.id, menu.name, menu.url, menu.icon, menu.parent_id]);
        }

        // Seed Users
        console.log("Seeding users...");

        const adminPassword = await bcrypt.hash("admin123", 10);
        const johnPassword = await bcrypt.hash("john123", 10);

        const users = [
            { id: 1, name: "Administrator", username: "admin", password_hash: adminPassword, is_admin: true },
            { id: 2, name: "John Doe", username: "johndoe", password_hash: johnPassword, is_admin: false },
        ];

        for (const user of users) {
            await pool.query("INSERT INTO users (id, name, username, password_hash, is_admin) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING", [user.id, user.name, user.username, user.password_hash, user.is_admin]);
        }

        // Seed User Roles
        console.log("Seeding user roles...");

        const userRoles = [
            { user_id: 1, role_id: 1 }, // Admin has Admin role
            { user_id: 2, role_id: 2 }, // John has Manager role
            { user_id: 2, role_id: 3 }, // John also has Developer role
        ];

        for (const userRole of userRoles) {
            await pool.query("INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT (user_id, role_id) DO NOTHING", [userRole.user_id, userRole.role_id]);
        }

        // Seed Role Menus
        console.log("Seeding role menus...");

        const roleMenus = [
            // Manager role menus
            { role_id: 2, menu_id: 1 }, // Dashboard
            { role_id: 2, menu_id: 5 }, // Reports
            { role_id: 2, menu_id: 6 }, // Report/Developer
            { role_id: 2, menu_id: 7 }, // Report/Tester

            // Developer role menus
            { role_id: 3, menu_id: 1 }, // Dashboard
            { role_id: 3, menu_id: 8 }, // Development
            { role_id: 3, menu_id: 9 }, // Development/Design
            { role_id: 3, menu_id: 10 }, // Development/Implementation
        ];

        for (const roleMenu of roleMenus) {
            await pool.query("INSERT INTO role_menus (role_id, menu_id) VALUES ($1, $2) ON CONFLICT (role_id, menu_id) DO NOTHING", [roleMenu.role_id, roleMenu.menu_id]);
        }

        // Reset sequences
        console.log("Resetting sequences...");

        await pool.query("SELECT setval('users_id_seq', COALESCE((SELECT MAX(id) FROM users), 1))");
        await pool.query("SELECT setval('roles_id_seq', COALESCE((SELECT MAX(id) FROM roles), 1))");
        await pool.query("SELECT setval('menus_id_seq', COALESCE((SELECT MAX(id) FROM menus), 1))");

        console.log("Database seeding completed successfully!");
        console.log("");
        console.log("Default users created:");
        console.log("1. Admin - username: admin, password: admin123");
        console.log("2. John Doe - username: johndoe, password: john123 (has Manager and Developer roles)");
        console.log("");
    } catch (error) {
        console.error("Error seeding database:", error);
        throw error;
    }
}

class Seeder {
    static async seed() {
        console.log("🌱 Running seeders...");
        try {
            await seedDatabase();
            console.log("✅ All seeders completed successfully!");
        } catch (error) {
            console.error("❌ Seeder failed:", error.message);
            throw error;
        }
    }

    static async fresh() {
        console.log("🌱 Fresh seeding (truncate + seed)...");
        try {
            // Truncate tables in reverse order
            console.log("🗑️  Truncating tables...");
            await pool.query("TRUNCATE TABLE role_menus, user_roles, menus, roles, users RESTART IDENTITY CASCADE");

            await seedDatabase();
            console.log("✅ Fresh seeding completed successfully!");
        } catch (error) {
            console.error("❌ Fresh seeding failed:", error.message);
            throw error;
        }
    }
}

// Run seeder if called directly
if (require.main === module) {
    seedDatabase()
        .then(() => {
            console.log("Seeding process completed.");
            pool.end();
            process.exit(0);
        })
        .catch((error) => {
            console.error("Seeding process failed:", error);
            pool.end();
            process.exit(1);
        });
}

module.exports = Seeder;
