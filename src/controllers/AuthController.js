const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ApiResponse = require("../response/ApiResponse");

class AuthController {
    static async login(req, res) {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return ApiResponse.badRequest(res, "Username and password are required");
            }

            // Find user by username
            const user = await User.findByUsername(username);
            if (!user) {
                return ApiResponse.unauthorized(res, "Invalid credentials");
            }

            // Verify password
            const isValidPassword = await bcrypt.compare(password, user.password_hash);
            if (!isValidPassword) {
                return ApiResponse.unauthorized(res, "Invalid credentials");
            }

            // Get user roles
            const roles = await User.getUserRoles(user.id);

            // If user has no roles
            if (roles.length === 0) {
                return ApiResponse.forbidden(res, "No roles assigned to this user");
            }

            // If user is admin or has only one role, create token with roleId
            if (user.is_admin || roles.length === 1) {
                const token = jwt.sign(
                    {
                        userId: user.id,
                        roleId: roles[0].id,
                        isAdmin: user.is_admin,
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: "24h" }
                );

                return ApiResponse.success(res, {
                    token,
                    is_admin: user.is_admin,
                });
            }

            // If user has multiple roles, create token without roleId for role selection
            if (roles.length > 1) {
                const token = jwt.sign(
                    {
                        userId: user.id,
                        isAdmin: user.is_admin,
                        // No roleId - user needs to select role
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: "24h" }
                );

                return ApiResponse.success(res, {
                    token,
                    is_admin: user.is_admin,
                });
            }
        } catch (error) {
            console.error("Login error:", error);
            return ApiResponse.error(res, "Login failed");
        }
    }

    static async selectRole(req, res) {
        try {
            const { roleId } = req.body;
            const { userId, isAdmin, roleId: currentRoleId } = req.user;

            if (!roleId) {
                return ApiResponse.badRequest(res, "Role ID is required");
            }

            // Check if user already has roleId in token (shouldn't be able to select again)
            if (currentRoleId) {
                return ApiResponse.badRequest(res, "User already has a role selected");
            }

            // Verify that user has this role
            const hasRole = await User.hasRole(userId, roleId);
            if (!hasRole) {
                return ApiResponse.forbidden(res, "User does not have access to this role");
            }

            // Get user roles to verify they have multiple roles
            const roles = await User.getUserRoles(userId);
            if (roles.length <= 1) {
                return ApiResponse.badRequest(res, "Role selection is only available for users with multiple roles");
            }

            // Create new token with selected roleId
            const token = jwt.sign(
                {
                    userId: userId,
                    roleId: roleId,
                    isAdmin: isAdmin,
                },
                process.env.JWT_SECRET,
                { expiresIn: "24h" }
            );

            return ApiResponse.success(res, { token });
        } catch (error) {
            console.error("Select role error:", error);
            return ApiResponse.error(res, "Role selection failed");
        }
    }

    static async getAvailableRoles(req, res) {
        try {
            const { userId, roleId: currentRoleId } = req.user;

            // Check if user already has roleId in token (shouldn't need to select)
            if (currentRoleId) {
                return ApiResponse.badRequest(res, "User already has a role selected");
            }

            // Get user roles
            const roles = await User.getUserRoles(userId);

            if (roles.length <= 1) {
                return ApiResponse.badRequest(res, "Role selection is only available for users with multiple roles");
            }

            return ApiResponse.success(res, {
                roles: roles.map((role) => ({
                    id: role.id,
                    name: role.name,
                    description: role.description,
                })),
            });
        } catch (error) {
            console.error("Get available roles error:", error);
            return ApiResponse.error(res, "Failed to retrieve available roles");
        }
    }
}

module.exports = AuthController;
