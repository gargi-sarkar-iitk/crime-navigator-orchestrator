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
  listDigitalArtifacts,
  createDigitalArtifact,
  getDigitalArtifact,
  updateDigitalArtifact,
  deleteDigitalArtifact,
} = require("../controller/user.controller");

const {
  searchItems,
  searchTechnique,
  searchSubTechnique,
  searchSubtechniqeDummy,
  fuzzySearch,
} = require("../controller/search.controller");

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
  [
    verifyToken,
    verifyRoleAndPermission("LAYER", "read"),
    verifyPermissionBit("read"),
  ],
  getLayer
);

router.put(
  "/user/layers/:layerID/update",
  [
    verifyToken,
    verifyRoleAndPermission("LAYER", "update"),
    verifyPermissionBit("write"),
  ],
  updateLayer
);
router.delete(
  "/user/layers/:layerID/delete",
  [
    verifyToken,
    verifyRoleAndPermission("LAYER", "delete"),
    verifyPermissionBit("write"),
  ],
  deleteLayer
);

router.get(
  "/user/layers/shared/fetch",
  [verifyToken, verifyPermissionBit("read")],
  getSharedLayers
);

router.get('/user/navigatorData', async (req, res) => {
  try {
    const tactics = await tacticData.aggregate([
      {
        $lookup: {
          from: 'techniques', // Ensure this matches the name of your techniques collection
          localField: '_id', // Field in Tactic schema
          foreignField: 'parentID', // Field in Technique schema
          as: 'techniques', // Output array field name
        },
      },
      {
        $project: {
          title: 1,
          desc: 1,
          techniques: {
            title: 1,
            id: 1,
            subtechniques: 1,
          }, // Only include necessary fields from techniques
        },
      },
    ]).exec();

    console.log(tactics); // Log to check output

    res.send({
      success: true,
      navData: tactics,
    });
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).send({
      success: false,
      message: 'An error occurred while fetching the data',
    });
  }
});


// router.get('/user/navigatorData', async (req, res) => {
//   try {
//     const techniques = await techniqueData.aggregate([
//       {
//         $addFields: {
//           parentID: {
//             $convert: {
//               input: "$parentID",
//               to: "objectId",
//               onError: null, // Handle cases where conversion might fail
//             }
//           }
//         }
//       },
//       {
//         $lookup: {
//           from: 'tactics', // Ensure this matches the name of your tactics collection
//           localField: 'parentID', // Field in Technique schema
//           foreignField: '_id', // Field in Tactic schema
//           as: 'tacticDetails', // Output array field name
//         },
//       },
//       {
//         $unwind: {
//           path: '$tacticDetails', // Deconstruct tacticDetails array to get individual tactics
//           preserveNullAndEmptyArrays: true, // Include techniques even if they have no matching tactics
//         },
//       },
//       {
//         $project: {
//           title: 1,
//           id: 1,
//           subtechniques: 1,
//           parentID: 1,
//           'tacticDetails.desc': 1,
//           'tacticDetails.title': 1, // Include specific fields from tacticDetails
          
//         },
//       },
//     ]).exec();

//     console.log(techniques); // Log to check output

//     res.send({
//       success: true,
//       navData: techniques,
//     });
//   } catch (error) {
//     console.error('Error fetching data:', error);
//     res.status(500).send({
//       success: false,
//       message: 'An error occurred while fetching the data',
//     });
//   }
// });



router.post("/user/technique/upsert", upsertTechnique);

router.post("/user/layers/:layerID/share", [verifyToken], shareLayer);
router.get("/user/layers/:layerID/shareList", [verifyToken], fetchSharedList);
router.post(
  "/user/layers/:layerID/share/remove",
  [verifyToken],
  removeSharedLayer
);
router.post(
  "/user/layers/:layerID/share/permission",
  [verifyToken],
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
router.post("/user/handles-info/save", [verifyToken], saveHandlesInfo);
router.post("/user/handles-info/remove", [verifyToken], removeHandle);
router.get("/user/handles-info/:layerID", [verifyToken], fetchHandles);
router.post("/user/register", verifyToken, registerUser);
router.get("/user/list", [verifyToken], fetchUsers);

// Routes related to digital Artifacts

router.post(
  "/user/digital-artifacts/create",
  [verifyToken, verifyRoleAndPermission("DIGITAL_ARTIFACTS", "write")],

  createDigitalArtifact
);
router.get("/user/digital-artifacts/list", [verifyToken], listDigitalArtifacts);
router.get(
  "/user/digital-artifacts/:artifactID",
  [verifyToken],
  getDigitalArtifact
);
router.put(
  "/user/digital-artifacts/:artifactID/update",
  [verifyToken, verifyRoleAndPermission("DIGITAL_ARTIFACTS", "write")], //This is for to update the tree and nodes
  updateDigitalArtifact
);
router.delete(
  "/user/digital-artifacts/:artifactID/delete",
  [verifyToken, verifyRoleAndPermission("DIGITAL_ARTIFACTS", "write")],
  deleteDigitalArtifact
);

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

// router.post("/appendNavigationData", (req, res) => {
//   req.body.navData.forEach((nav) => {
//     createTactics(nav).then((tacticResult) => {
//       console.log("TacticResult:: ", tacticResult);
//       nav.techniques.forEach((technique) => {
//         technique.parentID = tacticResult._id;
//         createTechniques(technique).then((techniqueResult) => {
//           console.log("Techniqueresult:: ", techniqueResult);
//           if (technique?.subtechniques?.length) {
//             technique.subtechniques.forEach((subTechnique) => {
//               subTechnique.parentID = techniqueResult._id;
//               createSubtechnique(subTechnique).then((subTechniqueResult) => {
//                 console.log("SubtechniqueResult:: ", subTechniqueResult);
//                 // res.send({
//                 //   success: true,
//                 //   message: "Data successfully added!",
//                 // });
//               });
//             });
//           }
//         });
//       });
//     });
//   });
// });

router.post("/appendNavigationData", async (req, res) => {
  try {
    for (const nav of req.body.navData) {
      const tacticResult = await createTactics(nav);
      console.log("TacticResult:: ", tacticResult);

      for (const technique of nav.techniques) {
        technique.parentID = tacticResult._id;
        const techniqueResult = await createTechniques(technique);
        console.log("Techniqueresult:: ", techniqueResult);

        if (technique?.subtechniques?.length) {
          for (const subTechnique of technique.subtechniques) {
            subTechnique.parentID = techniqueResult._id;
            const subTechniqueResult = await createSubtechnique(subTechnique);
            console.log("SubtechniqueResult:: ", subTechniqueResult);
          }
        }
      }
    }

    res.send({
      success: true,
      message: "Data successfully added!",
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send({
      success: false,
      message: "An error occurred while adding data.",
    });
  }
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

  console.log("updatedTactics:: ", updatedTactics);

  return updatedTactics;
};

module.exports = router;
