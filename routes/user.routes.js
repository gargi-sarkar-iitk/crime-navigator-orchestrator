const router = require("express").Router();
const { verifyToken } = require("../middleware/verifyToken");
const {
  verifyRoleAndPermission,
} = require("../middleware/verifyRoleAndPermission");
const {
  getProfile,
  registerUser,
  createLayer,
  getAllLayers,
  getLayer,
  updateLayer,
  deleteLayer,
} = require("../controller/user.controller");

router.get(
  "/user/profile",
  [verifyToken, verifyRoleAndPermission("PROFILE", "read")],
  getProfile
);
router.post(
  "/user/createlayer",
  [verifyToken, verifyRoleAndPermission("LAYER", "write")],
  createLayer
);
router.get(
  "/user/getAllLayers",
  [verifyToken, verifyRoleAndPermission("LAYER", "read")],
  getAllLayers
);

router.post(
  "/user/getLayer",
  [verifyToken, verifyRoleAndPermission("LAYER", "read")],
  getLayer
);

router.put(
  "/user/updateLayer",
  [verifyToken, verifyRoleAndPermission("LAYER", "update")],
  updateLayer
);
router.put(
  "/user/deleteLayer",
  [verifyToken, verifyRoleAndPermission("LAYER", "delete")],
  deleteLayer
);

router.post("/user/register", verifyToken, registerUser);
module.exports = router;
