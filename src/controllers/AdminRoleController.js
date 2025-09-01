const Role = require("../models/Role");
const Menu = require("../models/Menu");
const ApiResponse = require("../response/ApiResponse");

class AdminRoleController {
    static async getAllRoles(req, res) {
        try {
            const roles = await Role.getAllExceptAdmin();
            return ApiResponse.success(res, roles);
        } catch (error) {
            console.error("Get all roles error:", error);
            return ApiResponse.error(res, "Failed to retrieve roles");
        }
    }

    static async getRoleById(req, res) {
        try {
            const { id } = req.params;

            const role = await Role.findById(id);
            if (!role) {
                return ApiResponse.notFound(res, "Role not found");
            }

            // Don't return admin role
            if (role.id === 1) {
                return ApiResponse.forbidden(res, "Cannot access admin role");
            }

            // Get role menus
            const roleMenus = await Role.getMenus(id);
            const menuIds = roleMenus.map((menu) => menu.id);

            // Return role data according to README spec
            const roleData = {
                id: role.id,
                name: role.name,
                description: role.description,
                menu_id: menuIds,
            };

            return ApiResponse.success(res, roleData);
        } catch (error) {
            console.error("Get role by ID error:", error);
            return ApiResponse.error(res, "Failed to retrieve role");
        }
    }

    static async createRole(req, res) {
        try {
            const { name, description, menu_id } = req.body;

            if (!name) {
                return ApiResponse.badRequest(res, "Role name is required");
            }

            // Check if role name already exists
            const existingRole = await Role.findByName(name);
            if (existingRole) {
                return ApiResponse.conflict(res, "Role name already exists");
            }

            const roleData = {
                name,
                description: description || null,
            };

            const newRole = await Role.create(roleData);

            // Validate and assign menus if provided
            if (menu_id && menu_id.length > 0) {
                // Validate that all menu_ids exist
                for (const menuId of menu_id) {
                    const menu = await Menu.findById(menuId);
                    if (!menu) {
                        return ApiResponse.notFound(res, `Menu with ID ${menuId} not found`);
                    }
                }
                await Role.assignMenus(newRole.id, menu_id);
            }

            return ApiResponse.created(res, null, "Role created successfully");
        } catch (error) {
            console.error("Create role error:", error);
            return ApiResponse.error(res, "Failed to create role");
        }
    }

    static async updateRole(req, res) {
        try {
            const { id } = req.params;
            const { name, description, menu_id } = req.body;

            if (!name) {
                return ApiResponse.badRequest(res, "Role name is required");
            }

            const existingRole = await Role.findById(id);
            if (!existingRole) {
                return ApiResponse.notFound(res, "Role not found");
            }

            // Check if role name already exists (except for current role)
            const roleWithSameName = await Role.findByName(name);
            if (roleWithSameName && roleWithSameName.id != id) {
                return ApiResponse.conflict(res, "Role name already exists");
            }

            const roleData = {
                name,
                description: description || null,
            };

            await Role.update(id, roleData);

            // Validate and update menus
            if (menu_id && menu_id.length > 0) {
                // Validate that all menu_ids exist
                for (const menuId of menu_id) {
                    const menu = await Menu.findById(menuId);
                    if (!menu) {
                        return ApiResponse.notFound(res, `Menu with ID ${menuId} not found`);
                    }
                }
                await Role.assignMenus(id, menu_id);
            } else {
                // If no menus provided, remove all menu assignments
                await Role.assignMenus(id, []);
            }

            return ApiResponse.success(res, null, "Role updated successfully");
        } catch (error) {
            console.error("Update role error:", error);
            return ApiResponse.error(res, "Failed to update role");
        }
    }

    static async deleteRole(req, res) {
        try {
            const { id } = req.params;

            const existingRole = await Role.findById(id);
            if (!existingRole) {
                return ApiResponse.notFound(res, "Role not found");
            }

            // Don't allow deleting admin role
            if (id == 1) {
                return ApiResponse.forbidden(res, "Cannot delete admin role");
            }

            const deleted = await Role.delete(id);
            if (deleted) {
                return ApiResponse.success(res, null, "Role deleted successfully");
            } else {
                return ApiResponse.error(res, "Failed to delete role");
            }
        } catch (error) {
            console.error("Delete role error:", error);
            return ApiResponse.error(res, "Failed to delete role");
        }
    }
}

module.exports = AdminRoleController;
