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
  "/layers/create",
  [verifyToken, verifyRoleAndPermission("LAYER", "write")],
  createLayer
);
router.get(
  "/layers/all",
  [verifyToken, verifyRoleAndPermission("LAYER", "read")],
  getAllLayers
);

router.get(
  "/layers/:layerID",
  [verifyToken, verifyRoleAndPermission("LAYER", "read")],
  getLayer
);

router.put(
  "/layers/:layerID/update",
  [verifyToken, verifyRoleAndPermission("LAYER", "update")],
  updateLayer
);
router.put(
  "/layers/:layerID/delete",
  [verifyToken, verifyRoleAndPermission("LAYER", "delete")],
  deleteLayer
);

router.post("/user/register", verifyToken, registerUser);
module.exports = router;
