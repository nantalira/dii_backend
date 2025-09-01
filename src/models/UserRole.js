const pool = require("../config/database");

class UserRole {
    static async create(userId, roleId) {
        const query = "INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)";
        const result = await pool.query(query, [userId, roleId]);
        return result.rowCount > 0;
    }

    static async deleteByUserId(userId) {
        const query = "DELETE FROM user_roles WHERE user_id = $1";
        const result = await pool.query(query, [userId]);
        return result.rowCount;
    }

    static async deleteByRoleId(roleId) {
        const query = "DELETE FROM user_roles WHERE role_id = $1";
        const result = await pool.query(query, [roleId]);
        return result.rowCount;
    }

    static async assignRoles(userId, roleIds) {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Delete existing user-role assignments
            await client.query("DELETE FROM user_roles WHERE user_id = $1", [userId]);

            // Insert new assignments
            for (const roleId of roleIds) {
                await client.query("INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)", [userId, roleId]);
            }

            await client.query("COMMIT");
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    static async exists(userId, roleId) {
        const query = "SELECT 1 FROM user_roles WHERE user_id = $1 AND role_id = $2";
        const result = await pool.query(query, [userId, roleId]);
        return result.rows.length > 0;
    }
}

module.exports = UserRole;
