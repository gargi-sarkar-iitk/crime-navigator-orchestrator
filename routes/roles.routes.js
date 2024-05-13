const router = require("express").Router();
const { verifyToken } = require("../middleware/verifyToken");
const {
  verifyRole,
  createRole,
  removeRole,
} = require("../controller/verifyRole");
const {
  // checkPermission,
  addPermission,
  deletePermission,
  updatePermission,
  // checkUser,
} = require("../controller/verifyPermission");

// router.post("/checkPermission", verifyToken, checkPermission);
// router.get("/checkUser", verifyToken, checkUser);
router.post("/addPermission", verifyToken, verifyRole("admin"), addPermission);
router.post(
  "/deletePermission",
  verifyToken,
  verifyRole("admin"),
  deletePermission
);
router.post(
  "/updatePermission",
  verifyToken,
  verifyRole("admin"),
  updatePermission
);

router.post("/createRole", verifyToken, verifyRole("admin"), createRole);
router.post("/addAdminRole", verifyToken, createRole);
router.post("/removeRole", verifyToken, verifyRole("admin"), removeRole);


module.exports = router;
