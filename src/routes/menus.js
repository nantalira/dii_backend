const express = require("express");
const MenuController = require("../controllers/MenuController");
const { authenticateToken, requireRole } = require("../middleware/auth");
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Menus
 *   description: User menu management
 */

/**
 * @swagger
 * /menus:
 *   get:
 *     summary: Get user menus based on role
 *     tags: [Menus]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Menus retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessWithData'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/", authenticateToken, requireRole, MenuController.getUserMenus);

module.exports = router;
