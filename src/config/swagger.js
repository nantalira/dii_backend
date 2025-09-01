const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "DII Backend API",
            version: "1.0.0",
            description: "API untuk Sistem Manajemen Akses Karyawan",
            contact: {
                name: "API Support",
                email: "support@dii.com",
            },
        },
        servers: [
            {
                url: process.env.NODE_ENV === "production" ? "https://your-domain.com/api" : `http://localhost:${process.env.PORT || 3000}/api`,
                description: process.env.NODE_ENV === "production" ? "Production server" : "Development server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Enter JWT token",
                },
            },
            schemas: {
                Error: {
                    type: "object",
                    properties: {
                        message: {
                            type: "string",
                            example: "Error message",
                        },
                        errors: {
                            type: "object",
                            nullable: true,
                        },
                    },
                },
                Success: {
                    type: "object",
                    properties: {
                        message: {
                            type: "string",
                            example: "Operation completed successfully",
                        },
                    },
                },
                SuccessWithData: {
                    type: "object",
                    properties: {
                        message: {
                            type: "string",
                            example: "Success",
                        },
                        data: {
                            type: "object",
                            nullable: true,
                        },
                    },
                },
                User: {
                    type: "object",
                    properties: {
                        id: {
                            type: "integer",
                            example: 1,
                        },
                        username: {
                            type: "string",
                            example: "johndoe",
                        },
                        is_admin: {
                            type: "boolean",
                            example: false,
                        },
                        created_at: {
                            type: "string",
                            format: "date-time",
                        },
                    },
                },
                Role: {
                    type: "object",
                    properties: {
                        id: {
                            type: "integer",
                            example: 1,
                        },
                        name: {
                            type: "string",
                            example: "Manager",
                        },
                        description: {
                            type: "string",
                            example: "Manager role description",
                        },
                    },
                },
                Menu: {
                    type: "object",
                    properties: {
                        id: {
                            type: "integer",
                            example: 1,
                        },
                        name: {
                            type: "string",
                            example: "User Management",
                        },
                        url: {
                            type: "string",
                            example: "/users",
                        },
                        icon: {
                            type: "string",
                            example: "users",
                        },
                        parent_id: {
                            type: "integer",
                            nullable: true,
                            example: null,
                        },
                        children: {
                            type: "array",
                            items: {
                                $ref: "#/components/schemas/Menu",
                            },
                        },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ["./src/routes/*.js"], // Path to the API files
};

const specs = swaggerJSDoc(options);

module.exports = {
    specs,
    swaggerUi,
};
