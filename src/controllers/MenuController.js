const Menu = require("../models/Menu");
const ApiResponse = require("../response/ApiResponse");

class MenuController {
    static async getUserMenus(req, res) {
        try {
            const { roleId, isAdmin } = req.user;

            console.log(roleId, isAdmin);

            let menus;

            if (isAdmin) {
                // Admin gets all menus
                menus = await Menu.getAllMenusHierarchy();
            } else {
                // Regular user gets menus based on role
                menus = await Menu.getMenusHierarchyByRole(roleId);
            }

            return ApiResponse.success(res, menus);
        } catch (error) {
            console.error("Get user menus error:", error);
            return ApiResponse.error(res, "Failed to retrieve menus");
        }
    }
}

module.exports = MenuController;
