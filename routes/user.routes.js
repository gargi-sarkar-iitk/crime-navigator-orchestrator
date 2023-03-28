const db = require("../model/");
const validationData = db.validationData;
const crimePaths = db.crimepaths;
const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const { verifyToken } = require("../middleware/verifyToken");
const {
  verifyRoleAndPermission,
} = require("../middleware/verifyRoleAndPermission");
const {
  checkUser,
  getProfile,
  registerUser,
  createLayer,
  getAllLayers,
  getLayer,
  updateLayer,
  deleteLayer,
} = require("../controller/user.controller");

const { searchItems } = require("../controller/search.controller");

router.get("/user/checkUser", verifyToken, checkUser);

router.get(
  "/user/profile",
  [verifyToken, verifyRoleAndPermission("PROFILE", "read")],
  getProfile
);
router.post(
  "/user/layers/create",
  [verifyToken, verifyRoleAndPermission("LAYER", "write")],
  createLayer
);
router.get(
  "/user/layers/all",
  [verifyToken, verifyRoleAndPermission("LAYER", "read")],
  getAllLayers
);

router.get(
  "/user/layers/:layerID",
  [verifyToken, verifyRoleAndPermission("LAYER", "read")],
  getLayer
);

router.put(
  "/user/layers/:layerID/update",
  [verifyToken, verifyRoleAndPermission("LAYER", "update")],
  updateLayer
);
router.put(
  "/user/layers/:layerID/delete",
  [verifyToken, verifyRoleAndPermission("LAYER", "delete")],
  deleteLayer
);

router.get(
  "/user/search/:searchItem",
  [verifyToken, verifyRoleAndPermission("SEARCH", "read")],
  searchItems
);

router.post("/user/register", verifyToken, registerUser);

// Only for Dev purpose //////////////////
router.post("/appendValidationData", (req, res) => {
  req.body.navData.forEach((nav) => {
    createPaths(nav.path).then((results) => {
      if (results) {
        createValidations(nav, results).then((savedNavData) => {
          savedNavData.save().then(() => {
            console.log("Data saved..!");
          });
        });
      }
    });
  });
  res.status(200).send({
    message: "Data Successfully added",
  });
});

const createPaths = async (paths) => {
  const promises = [];
  const mappingID = uuidv4();
  await paths.forEach((eachPath) => {
    new Promise(async (resolve, reject) => {
      resolve(
        await new crimePaths({
          title: eachPath.title,
          desc: eachPath.desc,
          reference_links: eachPath.reference_links,
          path: eachPath.path,
          parentID: mappingID,
        }).save()
      );
    }).then((newCrimePaths) => {
      if (newCrimePaths) {
        promises.push(newCrimePaths);
      }
    });
  });
  return new Promise((resolve, reject) => {
    resolve({ mappingID, promises });
  });
};

const createValidations = (nav, pathInfo) => {
  return new Promise((resolve, reject) => {
    console.log(pathInfo.mappingID);
    const newValidationData = new validationData({
      title: nav.title,
      desc: nav.desc,
      uniqueID: `${pathInfo.mappingID}`,
    });
    if (newValidationData) {
      console.log(newValidationData);
      resolve(newValidationData);
    } else {
      reject(false);
    }
  });
};
module.exports = router;
