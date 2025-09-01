const Menu = require("../models/Menu");
const ApiResponse = require("../response/ApiResponse");

class AdminMenuController {
    static async getAllMenus(req, res) {
        try {
            const menus = await Menu.getAll();
            return ApiResponse.success(res, menus);
        } catch (error) {
            console.error("Get all menus error:", error);
            return ApiResponse.error(res, "Failed to retrieve menus");
        }
    }

    static async getMenuById(req, res) {
        try {
            const { id } = req.params;

            const menu = await Menu.findById(id);
            if (!menu) {
                return ApiResponse.notFound(res, "Menu not found");
            }

            return ApiResponse.success(res, menu);
        } catch (error) {
            console.error("Get menu by ID error:", error);
            return ApiResponse.error(res, "Failed to retrieve menu");
        }
    }

    static async createMenu(req, res) {
        try {
            const { name, url, icon, parent_id } = req.body;

            if (!name) {
                return ApiResponse.badRequest(res, "Menu name is required");
            }

            // Validate parent_id if provided
            if (parent_id !== null && parent_id !== undefined) {
                const parentMenu = await Menu.findById(parent_id);
                if (!parentMenu) {
                    return ApiResponse.notFound(res, "Parent menu not found");
                }
            }

            const menuData = {
                name,
                url: url || null,
                icon: icon || null,
                parent_id: parent_id || null,
            };

            await Menu.create(menuData);
            return ApiResponse.created(res, null, "Menu created successfully");
        } catch (error) {
            console.error("Create menu error:", error);
            return ApiResponse.error(res, "Failed to create menu");
        }
    }

    static async updateMenu(req, res) {
        try {
            const { id } = req.params;
            const { name, url, icon, parent_id } = req.body;

            if (!name) {
                return ApiResponse.badRequest(res, "Menu name is required");
            }

            const existingMenu = await Menu.findById(id);
            if (!existingMenu) {
                return ApiResponse.notFound(res, "Menu not found");
            }

            // Validate parent_id if provided
            if (parent_id !== null && parent_id !== undefined) {
                const parentMenu = await Menu.findById(parent_id);
                if (!parentMenu) {
                    return ApiResponse.notFound(res, "Parent menu not found");
                }
            }

            const menuData = {
                name,
                url: url || null,
                icon: icon || null,
                parent_id: parent_id || null,
            };

            await Menu.update(id, menuData);
            return ApiResponse.success(res, null, "Menu updated successfully");
        } catch (error) {
            console.error("Update menu error:", error);
            return ApiResponse.error(res, "Failed to update menu");
        }
    }

    static async deleteMenu(req, res) {
        try {
            const { id } = req.params;

            const existingMenu = await Menu.findById(id);
            if (!existingMenu) {
                return ApiResponse.notFound(res, "Menu not found");
            }

            // Check if menu has children
            const hasChildren = await Menu.hasChildren(id);
            if (hasChildren) {
                return ApiResponse.badRequest(res, "Cannot delete menu with children");
            }

            const deleted = await Menu.delete(id);
            if (deleted) {
                return ApiResponse.success(res, null, "Menu deleted successfully");
            } else {
                return ApiResponse.error(res, "Failed to delete menu");
            }
        } catch (error) {
            console.error("Delete menu error:", error);
            return ApiResponse.error(res, "Failed to delete menu");
        }
    }
}

module.exports = AdminMenuController;
