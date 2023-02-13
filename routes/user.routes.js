const router = require("express").Router();
const { verifyToken } = require("../middleware/verifyToken");
const {
  verifyRoleAndPermission,
} = require("../middleware/verifyRoleAndPermission");
const { getProfile } = require("../controller/user.controller");

router.post("/user/register", verifyToken, verifyRoleAndPermission);
router.get(
  "/user/profile",
  [verifyToken, verifyRoleAndPermission("user", "DASHBOARD", "read")],
  getProfile
);

module.exports = router;
