const db = require("../model/");
const validationData = db.validationData;
const crimePaths = db.crimepaths;
const tacticData = db.tactics;
const techniqueData = db.technique;
const subTechnique = db.subTechnique;
const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const { verifyToken } = require("../middleware/verifyToken");
const {
  verifyRoleAndPermission,
  verifyPermissionBit,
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
  shareLayer,
  removeSharedLayer,
  changeLayerPermission,
  fetchSharedList,
  getHandles,
  searchThirdPartyHandles,
  saveHandlesInfo,
  removeHandle,
  getValidationData,
  getCrimePaths,
  fetchHandles,
  fetchUsers,
  getSharedLayers,
  upsertTechnique,
} = require("../controller/user.controller");

const {
  searchItems,
  searchTechnique,
  searchSubTechnique,
  searchSubtechniqeDummy,
  fuzzySearch,
} = require("../controller/search.controller");
const { verify } = require("jsonwebtoken");
const { auditLog } = require("../middleware/auditLog");

router.get("/user/checkUser", verifyToken, checkUser);

router.get(
  "/user/profile",
  [verifyToken, verifyRoleAndPermission("PROFILE", "read")],
  getProfile
);
router.post(
  "/user/layers/create",
  [verifyToken, verifyRoleAndPermission("LAYER", "write"), auditLog("layer.create")],
  createLayer
);
router.get(
  "/user/layers/all",
  [verifyToken, verifyRoleAndPermission("LAYER", "read")],
  getAllLayers
);

router.get(
  "/user/layers/:layerID",
  [
    verifyToken,
    verifyRoleAndPermission("LAYER", "read"),
    verifyPermissionBit("read"),
    auditLog("layer.read"),
  ],
  getLayer
);

router.put(
  "/user/layers/:layerID/update",
  [
    verifyToken,
    verifyRoleAndPermission("LAYER", "update"),
    verifyPermissionBit("write"),
    auditLog("layer.update"),
  ],
  updateLayer
);
router.delete(
  "/user/layers/:layerID/delete",
  [
    verifyToken,
    verifyRoleAndPermission("LAYER", "delete"),
    verifyPermissionBit("write"),
    auditLog("layer.delete"),
  ],
  deleteLayer
);

// getSharedLayers already filters on accessedBy.userId; there is no single
// layer to check here, so the per-layer permission middleware does not apply.
router.get("/user/layers/shared/fetch", [verifyToken], getSharedLayers);

router.get("/user/navigatorData", (req, res) => {
  tacticData.find({}).then((tactics) => {
    getNavData(tactics).then((navData) => {
      res.send({
        success: true,
        navData,
      });
    });
  });
});

router.post(
  "/user/technique/upsert",
  [verifyToken, verifyRoleAndPermission("TECHNIQUE", "write"), auditLog("technique.upsert")],
  upsertTechnique
);

router.post("/user/layers/:layerID/share", [verifyToken, auditLog("layer.share")], shareLayer);
router.get("/user/layers/:layerID/shareList", [verifyToken], fetchSharedList);
router.post(
  "/user/layers/:layerID/share/remove",
  [verifyToken, auditLog("layer.share.remove")],
  removeSharedLayer
);
router.post(
  "/user/layers/:layerID/share/permission",
  [verifyToken, auditLog("layer.share.permission")],
  changeLayerPermission
);

router.get(
  "/user/validation/search/:searchItem",
  [verifyToken, verifyRoleAndPermission("SEARCH", "read")],
  searchItems
);

router.post(
  "/user/navigation/search",
  [verifyToken, verifyRoleAndPermission("SEARCH", "read")],
  searchItems,
  searchTechnique,
  searchSubTechnique
);

router.get(
  "/user/navigation/dummy/search/:searchItem",
  [verifyToken, verifyRoleAndPermission("SEARCH", "read")],
  searchSubtechniqeDummy
);
router.get(
  "/user/fuzzy/:searchItem",
  [verifyToken, verifyRoleAndPermission("SEARCH", "read")],
  fuzzySearch
);

router.get("/user/path/:searchItem", [verifyToken], getCrimePaths);
router.get("/user/validations/:searchItem", [verifyToken], getValidationData);
router.get("/user/handles-list", [verifyToken], getHandles);
router.post("/user/handles/search", [verifyToken], searchThirdPartyHandles);
router.post("/user/handles-info/save", [verifyToken, auditLog("handle.save")], saveHandlesInfo);
router.post("/user/handles-info/remove", [verifyToken, auditLog("handle.remove")], removeHandle);
router.get("/user/handles-info/:layerID", [verifyToken], fetchHandles);
router.post("/user/register", verifyToken, registerUser);
router.get("/user/list", [verifyToken], fetchUsers);

// Only for Dev purpose //////////////////
// Seeding routes write directly into the shared knowledge base. They are
// mounted only when CN_ENABLE_SEED_ROUTES=true and always require a token.
const seedGuard = (req, res, next) =>
  process.env.CN_ENABLE_SEED_ROUTES === "true"
    ? next()
    : res.status(404).send({ message: "Not found" });

router.post("/appendValidationData", [seedGuard, verifyToken, verifyRoleAndPermission("SEED", "write")], (req, res) => {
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
  const mappingID = db.mongoose.Types.ObjectId();
  await paths.forEach((eachPath) => {
    new Promise(async (resolve, reject) => {
      resolve(
        await new crimePaths({
          title: eachPath.title,
          desc: eachPath.desc,
          reference_links: eachPath.reference_links,
          path: eachPath.path,
          uniqueId: mappingID,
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
  console.log("PathInfo:: ", pathInfo);
  return new Promise((resolve, reject) => {
    console.log(pathInfo.mappingID);
    const newValidationData = new validationData({
      title: nav.title,
      desc: nav.desc,
      uniqueId: `${pathInfo.mappingID}`,
    });
    if (newValidationData) {
      console.log(newValidationData);
      resolve(newValidationData);
    } else {
      reject(false);
    }
  });
};

router.post("/appendNavigationData", [seedGuard, verifyToken, verifyRoleAndPermission("SEED", "write")], (req, res) => {
  req.body.navData.forEach((nav) => {
    createTactics(nav).then((tacticResult) => {
      console.log("TacticResult:: ", tacticResult);
      nav.techniques.forEach((technique) => {
        technique.parentID = tacticResult._id;
        createTechniques(technique).then((techniqueResult) => {
          console.log("Techniqueresult:: ", techniqueResult);
          if (technique?.subtechniques?.length) {
            technique.subtechniques.forEach((subTechnique) => {
              subTechnique.parentID = techniqueResult._id;
              createSubtechnique(subTechnique).then((subTechniqueResult) => {
                console.log("SubtechniqueResult:: ", subTechniqueResult);
                // res.send({
                //   success: true,
                //   message: "Data successfully added!",
                // });
              });
            });
          }
        });
      });
    });
  });
});

const createTactics = (navData) => {
  return new Promise((resolve, reject) => {
    resolve(
      new tacticData({
        title: navData.title,
        desc: navData.desc,
      }).save()
    );
  });
};

const createTechniques = (technique) => {
  return new Promise((resolve, reject) => {
    resolve(
      new techniqueData({
        title: technique.title,
        id: technique.id,
        parentID: technique.parentID,
        subtechniques: technique.subtechniques,
      }).save()
    );
  });
};

const createSubtechnique = (subtechnique) => {
  return new Promise((resolve, reject) => {
    resolve(
      new subTechnique({
        title: subtechnique.title,
        id: subtechnique.id,
        parentID: subtechnique.parentID,
      }).save()
    );
  });
};

const promiseForEach = (array, callback) => {
  return array.reduce((promise, item) => {
    return promise.then(() => callback(item));
  }, Promise.resolve());
};

const getNavData = async (tactics) => {
  const updatedTactics = [];

  await promiseForEach(tactics, async (tactic) => {
    if (tactic) {
      const techniques = await techniqueData.find({ parentID: tactic._id });
      tactic.techniques = techniques;

      await promiseForEach(techniques, async (technique) => {
        if (technique) {
          const subtechniques = await subTechnique.find({
            parentID: technique._id,
          });
          technique.subtechniques = subtechniques;
        }
      });

      updatedTactics.push(tactic);
    }
  });

  return updatedTactics;
};

module.exports = router;
