const jwt = require("jsonwebtoken");
const ApiResponse = require("../response/ApiResponse");

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
        return ApiResponse.unauthorized(res, "Access token is required");
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return ApiResponse.unauthorized(res, "Invalid or expired token");
        }

        req.user = decoded;
        next();
    });
};

const requireRole = (req, res, next) => {
    if (!req.user || !req.user.roleId) {
        return ApiResponse.forbidden(res, "Please select a role first using /auth/select-role");
    }
    next();
};

const requireAdmin = (req, res, next) => {
    if (!req.user || !req.user.isAdmin) {
        return ApiResponse.forbidden(res, "Admin access required");
    }
    next();
};

const requireRoleSelection = (req, res, next) => {
    if (!req.user) {
        return ApiResponse.unauthorized(res, "Authentication required");
    }
    if (req.user.roleId) {
        return ApiResponse.badRequest(res, "User already has a role selected");
    }
    next();
};

module.exports = {
    authenticateToken,
    requireRole,
    requireAdmin,
    requireRoleSelection,
};
