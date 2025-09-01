const express = require("express");
const authRoutes = require("./auth");
const menuRoutes = require("./menus");
const adminRoutes = require("./admin");
const router = express.Router();

router.use("/auth", authRoutes);
router.use("/menus", menuRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
