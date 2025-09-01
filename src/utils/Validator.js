class Validator {
    static validateRequired(fields, data) {
        const errors = [];

        fields.forEach((field) => {
            if (!data[field] || (typeof data[field] === "string" && data[field].trim() === "")) {
                errors.push(`${field} is required`);
            }
        });

        return errors;
    }

    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static validatePassword(password) {
        const errors = [];

        if (password.length < 6) {
            errors.push("Password must be at least 6 characters long");
        }

        return errors;
    }

    static validateUsername(username) {
        const errors = [];

        if (username.length < 3) {
            errors.push("Username must be at least 3 characters long");
        }

        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            errors.push("Username can only contain letters, numbers, and underscore");
        }

        return errors;
    }

    static isPositiveInteger(value) {
        return Number.isInteger(Number(value)) && Number(value) > 0;
    }

    static validateArray(arr, minLength = 1) {
        return Array.isArray(arr) && arr.length >= minLength;
    }
}

module.exports = Validator;
