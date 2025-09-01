const pool = require("../config/database");

class Role {
    static async findById(id) {
        const query = "SELECT * FROM roles WHERE id = $1";
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    static async findByName(name) {
        const query = "SELECT * FROM roles WHERE name = $1";
        const result = await pool.query(query, [name]);
        return result.rows[0];
    }

    static async create(roleData) {
        const { name, description } = roleData;
        const query = `
      INSERT INTO roles (name, description) 
      VALUES ($1, $2) 
      RETURNING *
    `;
        const result = await pool.query(query, [name, description]);
        return result.rows[0];
    }

    static async update(id, roleData) {
        const { name, description } = roleData;
        const query = `
      UPDATE roles 
      SET name = $2, description = $3 
      WHERE id = $1 
      RETURNING *
    `;
        const result = await pool.query(query, [id, name, description]);
        return result.rows[0];
    }

    static async delete(id) {
        const query = "DELETE FROM roles WHERE id = $1";
        const result = await pool.query(query, [id]);
        return result.rowCount > 0;
    }

    static async getAllExceptAdmin() {
        const query = "SELECT * FROM roles WHERE id != 1 ORDER BY id";
        const result = await pool.query(query);
        return result.rows;
    }

    static async getAll() {
        const query = "SELECT * FROM roles ORDER BY id";
        const result = await pool.query(query);
        return result.rows;
    }

    static async assignMenus(roleId, menuIds) {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");

            // Delete existing role-menu assignments
            await client.query("DELETE FROM role_menus WHERE role_id = $1", [roleId]);

            // Insert new assignments
            for (const menuId of menuIds) {
                await client.query("INSERT INTO role_menus (role_id, menu_id) VALUES ($1, $2)", [roleId, menuId]);
            }

            await client.query("COMMIT");
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    }

    static async getMenus(roleId) {
        const query = `
      SELECT m.* 
      FROM menus m 
      JOIN role_menus rm ON m.id = rm.menu_id 
      WHERE rm.role_id = $1
      ORDER BY m.id
    `;
        const result = await pool.query(query, [roleId]);
        return result.rows;
    }
}

module.exports = Role;
