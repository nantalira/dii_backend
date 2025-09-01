const bcrypt = require("bcryptjs");
const User = require("../models/User");
const UserRole = require("../models/UserRole");
const Role = require("../models/Role");
const ApiResponse = require("../response/ApiResponse");
const Validator = require("../utils/Validator");

class AdminUserController {
    static async getAllUsers(req, res) {
        try {
            const users = await User.getAllExceptAdmin();
            return ApiResponse.success(res, users);
        } catch (error) {
            console.error("Get all users error:", error);
            return ApiResponse.error(res, "Failed to retrieve users");
        }
    }

    static async getUserById(req, res) {
        try {
            const { id } = req.params;

            const user = await User.findById(id);
            if (!user) {
                return ApiResponse.notFound(res, "User not found");
            }

            // Don't return admin user
            if (user.id === 1) {
                return ApiResponse.forbidden(res, "Cannot access admin user");
            }

            // Get user roles
            const userRoles = await User.getUserRoles(id);
            const roleIds = userRoles.map((role) => role.id);

            // Return user data according to README spec
            const userData = {
                id: user.id,
                name: user.name,
                username: user.username,
                role_id: roleIds,
            };

            return ApiResponse.success(res, userData);
        } catch (error) {
            console.error("Get user by ID error:", error);
            return ApiResponse.error(res, "Failed to retrieve user");
        }
    }

    static async createUser(req, res) {
        try {
            const { name, username, password, role_id } = req.body;

            // Validate required fields
            const requiredErrors = Validator.validateRequired(["name", "username", "password"], req.body);
            if (requiredErrors.length > 0) {
                return ApiResponse.validationError(res, requiredErrors);
            }

            // Validate role_id array
            if (!Validator.validateArray(role_id)) {
                return ApiResponse.badRequest(res, "At least one role must be assigned");
            }

            // Validate that all role_ids exist
            for (const roleId of role_id) {
                const role = await Role.findById(roleId);
                if (!role) {
                    return ApiResponse.notFound(res, `Role with ID ${roleId} not found`);
                }
            }

            // Validate username format
            const usernameErrors = Validator.validateUsername(username);
            if (usernameErrors.length > 0) {
                return ApiResponse.validationError(res, usernameErrors);
            }

            // Validate password
            const passwordErrors = Validator.validatePassword(password);
            if (passwordErrors.length > 0) {
                return ApiResponse.validationError(res, passwordErrors);
            }

            // Check if username already exists
            const existingUser = await User.findByUsername(username);
            if (existingUser) {
                return ApiResponse.conflict(res, "Username already exists");
            }

            // Hash password
            const password_hash = await bcrypt.hash(password, 10);

            // Create user
            const userData = {
                name,
                username,
                password_hash,
                is_admin: false,
            };

            const newUser = await User.create(userData);

            // Assign roles
            await UserRole.assignRoles(newUser.id, role_id);

            return ApiResponse.created(res, null, "User created successfully");
        } catch (error) {
            console.error("Create user error:", error);
            return ApiResponse.error(res, "Failed to create user");
        }
    }

    static async updateUser(req, res) {
        try {
            const { id } = req.params;
            const { name, username, role_id } = req.body;

            if (!name || !username || !role_id || role_id.length === 0) {
                return ApiResponse.badRequest(res, "Name, username, and at least one role are required");
            }

            // Validate that all role_ids exist
            for (const roleId of role_id) {
                const role = await Role.findById(roleId);
                if (!role) {
                    return ApiResponse.notFound(res, `Role with ID ${roleId} not found`);
                }
            }

            const existingUser = await User.findById(id);
            if (!existingUser) {
                return ApiResponse.notFound(res, "User not found");
            }

            // Check if username already exists (except for current user)
            const userWithSameUsername = await User.findByUsername(username);
            if (userWithSameUsername && userWithSameUsername.id != id) {
                return ApiResponse.conflict(res, "Username already exists");
            }

            // Prepare update data (password cannot be changed via this endpoint)
            const userData = {
                name,
                username,
            };

            // Update user (without password)
            await User.update(id, userData);

            // Update roles
            await UserRole.assignRoles(id, role_id);

            return ApiResponse.success(res, null, "User updated successfully");
        } catch (error) {
            console.error("Update user error:", error);
            return ApiResponse.error(res, "Failed to update user");
        }
    }

    static async deleteUser(req, res) {
        try {
            const { id } = req.params;

            const existingUser = await User.findById(id);
            if (!existingUser) {
                return ApiResponse.notFound(res, "User not found");
            }

            // Don't allow deleting admin user
            if (existingUser.is_admin) {
                return ApiResponse.forbidden(res, "Cannot delete admin user");
            }

            const deleted = await User.delete(id);
            if (deleted) {
                return ApiResponse.success(res, null, "User deleted successfully");
            } else {
                return ApiResponse.error(res, "Failed to delete user");
            }
        } catch (error) {
            console.error("Delete user error:", error);
            return ApiResponse.error(res, "Failed to delete user");
        }
    }
}

module.exports = AdminUserController;
