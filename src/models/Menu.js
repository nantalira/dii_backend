const pool = require("../config/database");

class Menu {
    static async findById(id) {
        const query = "SELECT * FROM menus WHERE id = $1";
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    static async create(menuData) {
        const { name, url, icon, parent_id } = menuData;
        const query = `
      INSERT INTO menus (name, url, icon, parent_id) 
      VALUES ($1, $2, $3, $4) 
      RETURNING *
    `;
        const result = await pool.query(query, [name, url, icon, parent_id]);
        return result.rows[0];
    }

    static async update(id, menuData) {
        const { name, url, icon, parent_id } = menuData;
        const query = `
      UPDATE menus 
      SET name = $2, url = $3, icon = $4, parent_id = $5 
      WHERE id = $1 
      RETURNING *
    `;
        const result = await pool.query(query, [id, name, url, icon, parent_id]);
        return result.rows[0];
    }

    static async delete(id) {
        const query = "DELETE FROM menus WHERE id = $1";
        const result = await pool.query(query, [id]);
        return result.rowCount > 0;
    }

    static async getAll() {
        const query = `
      SELECT m.id, m.name, m.url, m.icon, m.parent_id, p.name as parent_name
      FROM menus m
      LEFT JOIN menus p ON m.parent_id = p.id
      ORDER BY m.id
    `;
        const result = await pool.query(query);
        return result.rows;
    }

    static async getMenusByRole(roleId) {
        const query = `
      SELECT DISTINCT m.id, m.name, m.url, m.icon, m.parent_id
      FROM menus m
      JOIN role_menus rm ON m.id = rm.menu_id
      WHERE rm.role_id = $1
      ORDER BY m.id
    `;
        const result = await pool.query(query, [roleId]);
        return result.rows;
    }

    static async getAllMenusHierarchy() {
        const query = "SELECT id, name, url, icon, parent_id FROM menus ORDER BY id";
        const result = await pool.query(query);
        return this.buildMenuTree(result.rows);
    }

    static async getMenusHierarchyByRole(roleId) {
        const menus = await this.getMenusByRole(roleId);
        return this.buildMenuTree(menus);
    }

    static buildMenuTree(menus, parentId = null) {
        const tree = [];

        menus.forEach((menu) => {
            if (menu.parent_id === parentId) {
                const children = this.buildMenuTree(menus, menu.id);
                tree.push({
                    id: menu.id,
                    name: menu.name,
                    url: menu.url,
                    icon: menu.icon,
                    children: children,
                });
            }
        });

        return tree;
    }

    static async hasChildren(id) {
        const query = "SELECT COUNT(*) as count FROM menus WHERE parent_id = $1";
        const result = await pool.query(query, [id]);
        return parseInt(result.rows[0].count) > 0;
    }
}

module.exports = Menu;
