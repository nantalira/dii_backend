const ApiResponse = require("../response/ApiResponse");

const errorHandler = (err, req, res, next) => {
    console.error("Error:", err);

    // Database connection errors
    if (err.code === "ECONNREFUSED") {
        return ApiResponse.error(res, "Database connection failed", 500);
    }

    // PostgreSQL errors
    if (err.code === "23505") {
        // Unique constraint violation
        return ApiResponse.conflict(res, "Resource already exists");
    }

    if (err.code === "23503") {
        // Foreign key constraint violation
        return ApiResponse.badRequest(res, "Referenced resource does not exist");
    }

    if (err.code === "23502") {
        // Not null constraint violation
        return ApiResponse.badRequest(res, "Required field is missing");
    }

    // JWT errors
    if (err.name === "JsonWebTokenError") {
        return ApiResponse.unauthorized(res, "Invalid token");
    }

    if (err.name === "TokenExpiredError") {
        return ApiResponse.unauthorized(res, "Token expired");
    }

    // Validation errors
    if (err.name === "ValidationError") {
        return ApiResponse.validationError(res, err.errors);
    }

    // Default error
    return ApiResponse.error(res, err.message || "Internal Server Error", 500);
};

const notFound = (req, res) => {
    return ApiResponse.notFound(res, `Route ${req.originalUrl} not found`);
};

module.exports = {
    errorHandler,
    notFound,
};
