const router = require("express").Router();
const { verifyToken } = require("../middleware/verifyToken");
const {
  verifyRoleAndPermission,
} = require("../middleware/verifyRoleAndPermission");
const { getProfile, registerUser } = require("../controller/user.controller");

router.get(
  "/user/profile",
  [verifyToken, verifyRoleAndPermission("PROFILE", "read")],
  getProfile
);
router.post("/user/register", verifyToken, registerUser);
module.exports = router;
