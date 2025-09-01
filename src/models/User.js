const pool = require("../config/database");

class User {
    static async findById(id) {
        const query = "SELECT * FROM users WHERE id = $1";
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    static async findByUsername(username) {
        const query = "SELECT * FROM users WHERE username = $1";
        const result = await pool.query(query, [username]);
        return result.rows[0];
    }

    static async create(userData) {
        const { name, username, password_hash, is_admin = false } = userData;
        const query = `
      INSERT INTO users (name, username, password_hash, is_admin) 
      VALUES ($1, $2, $3, $4) 
      RETURNING id, name, username, is_admin, created_at
    `;
        const result = await pool.query(query, [name, username, password_hash, is_admin]);
        return result.rows[0];
    }

    static async update(id, userData) {
        const { name, username } = userData;
        const query = `
      UPDATE users 
      SET name = $2, username = $3, updated_at = NOW() 
      WHERE id = $1 
      RETURNING id, name, username, is_admin, updated_at
    `;
        const result = await pool.query(query, [id, name, username]);
        return result.rows[0];
    }

    static async updateWithPassword(id, userData) {
        const { name, username, password_hash } = userData;
        const query = `
      UPDATE users 
      SET name = $2, username = $3, password_hash = $4, updated_at = NOW() 
      WHERE id = $1 
      RETURNING id, name, username, is_admin, updated_at
    `;
        const result = await pool.query(query, [id, name, username, password_hash]);
        return result.rows[0];
    }

    static async delete(id) {
        const query = "DELETE FROM users WHERE id = $1";
        const result = await pool.query(query, [id]);
        return result.rowCount > 0;
    }

    static async getAllExceptAdmin() {
        const query = "SELECT id, name, username, is_admin, created_at FROM users WHERE id != 1 ORDER BY id";
        const result = await pool.query(query);
        return result.rows;
    }

    static async getUserRoles(userId) {
        const query = `
      SELECT r.id, r.name, r.description 
      FROM roles r 
      JOIN user_roles ur ON r.id = ur.role_id 
      WHERE ur.user_id = $1
    `;
        const result = await pool.query(query, [userId]);
        return result.rows;
    }

    static async hasRole(userId, roleId) {
        const query = "SELECT 1 FROM user_roles WHERE user_id = $1 AND role_id = $2";
        const result = await pool.query(query, [userId, roleId]);
        return result.rows.length > 0;
    }
}

module.exports = User;
