const db = require("../model/");
const axios = require("axios");
const oui = require("oui");
const User = db.user;
const Layer = db.layers;
const Handles = db.handles;
const handlesLookupInfo = db.handlesLookupInfo;
const validationData = db.validationData;
const crimePaths = db.crimepaths;

const getProfile = (req, res) => {
  res.status(200).send({
    success: true,
    userId: req.userId,
  });
};

const checkUser = (req, res) => {
  User.find({ userId: req.userId }).exec((err, response) => {
    if (err) {
      res.status(200).send({
        success: false,
        message: "User not found in Database",
      });
      return;
    }
    res.status(200).send({
      success: true,
      message: "EMPTY",
    });
    return;
  });
};

const registerUser = (req, res) => {
  User.findOne({
    userId: req.userId,
  }).exec((err, user) => {
    if (err) {
      res.status(500).send({
        message: err,
      });
    }
    if (!user) {
      const newUser = new User({
        userId: req.userId,
      });
      newUser.save((err, user) => {
        if (err) {
          res.status(500).send({
            message: err,
          });
        }
        if (user) {
          res.status(200).send({
            status: true,
            message: "Registered",
          });
        }
      });
    }
  });
};

const createLayer = async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.userId });
    if (!user) {
      res.status(404).send({ message: "User not found" });
      return;
    }
    if (user.layers) {
      const newLayer = new Layer({
        title: req.body.title || "",
        description: req.body.description || "",
        selectedItems: req.body.selectedItems || [],
        userId: user.userId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      const savedLayer = await newLayer.save();
      delete savedLayer._id;
      user.layers.push(savedLayer);
      const newLayerInfo = JSON.parse(JSON.stringify(savedLayer));
      delete newLayerInfo._id;
      const savedUserInfo = await user.save();
      if (savedUserInfo) {
        res.status(200).send(Object.assign(newLayerInfo, { success: true }));
        return;
      }
    }
  } catch (err) {
    res.status(500).send({ message: err });
  }
};

const getAllLayers = (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  Layer.find({ userId: req.userId })
    .populate("handles")
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ updatedAt: -1 })
    .exec((err, layers) => {
      if (err) {
        res
          .status(500)
          .send({ success: false, message: "Error finding layers" });
        return;
      }
      if (!layers.length) {
        res.status(200).send({
          success: false,
          layersList: [],
          message: "EMPTY",
        });
        return;
      }
      const newLayers = JSON.parse(JSON.stringify(layers));
      newLayers.forEach((layer) => {
        const groupedHandles = {};
        layer.handles.forEach((handle) => {
          if (groupedHandles[handle]) {
            groupedHandles[handle].push({
              layerId: handle.layerID,
              lookupHandleId: handle.lookupHandleId,
            });
          } else {
            groupedHandles[handle.handleType] = [
              {
                layerId: handle.layerID,
                lookupHandleId: handle.lookupHandleId,
              },
            ];
          }
        });
        layer.handles = groupedHandles;
        delete layer._id;
      });
      res.status(200).send({
        success: true,
        layersList: newLayers,
      });
    });
};

const getLayer = (req, res) => {
  Layer.find({ userId: req.userId, layerID: req.params.layerID })
    .populate("handles")
    .exec((err, layer) => {
      if (err) {
        res
          .status(200)
          .send({ success: false, message: "Error finding a layer" });
        return;
      }
      if (layer && layer.length) {
        const newLayer = JSON.parse(JSON.stringify(layer[0]));
        delete newLayer._id;

        // Group handles by handleType
        const groupedHandles = {};
        newLayer.handles.forEach((handle) => {
          if (groupedHandles[handle.handleType]) {
            groupedHandles[handle.handleType].push({
              layerId: handle.layerID,
              lookupHandleId: handle.lookupHandleId,
            });
          } else {
            groupedHandles[handle.handleType] = [
              {
                layerId: handle.layerID,
                lookupHandleId: handle.lookupHandleId,
              },
            ];
          }
        });

        res.status(200).send({
          success: true,
          layer: {
            ...newLayer,
            handles: groupedHandles,
          },
        });
        return;
      }
      res.status(200).send({
        success: false,
        message: "EMPTY",
      });
    });
};

// getLayer with pagination that sorts by updatedAt
// const getLayer = (req, res) => {
//   const { page = 1, limit = 10 } = req.query;
//   Layer.find({ userId: req.userId, layerID: req.params.layerID })
//     .populate("handles")
//     .limit(limit * 1)
//     .skip((page - 1) * limit)
//     .sort({ updatedAt: -1 })
//     .exec((err, layer) => {
//       if (err) {
//         res
//           .status(200)
//           .send({ success: false, message: "Error finding a layer" });
//         return;
//       }
//       if (layer && layer.length) {
//         const newLayer = JSON.parse(JSON.stringify(layer[0]));
//         delete newLayer._id;

//         // Group handles by handleType
//         const groupedHandles = {};
//         newLayer.handles.forEach((handle) => {
//           if (groupedHandles[handle.handleType]) {
//             groupedHandles[handle.handleType].push({
//               layerId: handle.layerID,
//               value: handle.lookupValue,
//               handleId: handle._id,
//               serviceProvider: handle.serviceProvider,
//               addedOn: handle.addedOn,
//               locationDetails: {
//                 address: handle.address,
//                 state: handle.state,
//               },
//             });
//           } else {
//             groupedHandles[handle.handleType] = [
//               {
//                 layerId: handle.layerID,
//                 value: handle.lookupValue,
//                 serviceProvider: handle.serviceProvider,
//                 handleId: handle._id,
//                 addedOn: handle.addedOn,
//                 locationDetails: {
//                   address: handle.address,
//                   state: handle.state,
//                 },
//               },
//             ];
//           }
//         });

//         res.status(200).send({
//           success: true,
//           layer: {
//             ...newLayer,
//             handles: groupedHandles,
//           },
//         });
//         return;
//       }
//       res.status(200).send({
//         success: false,
//         message: "EMPTY",
//       });
//     });
// };

const updateLayer = (req, res) => {
  Layer.findOneAndUpdate(
    { userId: req.userId, layerID: req.params.layerID },
    {},
    (err, layer) => {
      if (err) {
        res.status(500).send({ message: "Error finding a layer" });
        return;
      }
      if (layer) {
        updateLayerData(layer, req.body.layer);
        layer.updatedAt = Date.now();
        layer.save((err, layerInfo) => {
          if (err) {
            res.status(500).send({ message: "Error updating a layer" });
            return;
          }
          if (layerInfo) {
            res.status(200).send(Object.assign(layerInfo, { success: true }));
            return;
          }
        });
      } else {
        res.status(404).send({ message: "EMPTY" });
        return;
      }
    }
  );
};

const deleteLayer = (req, res) => {
  Layer.findOneAndRemove(
    { userId: req.userId, layerID: req.params.layerID },
    (err, data) => {
      if (err) {
        res.status(500).send({
          message: "Error finding a layer",
        });
        return;
      }
      if (data) {
        res.status(200).send({
          success: true,
          message: "Layer deleted..!",
        });
        return;
      } else {
        res.status(500).send({
          message: "Layer is already deleted..!",
        });
      }
    }
  );
};

const updateLayerData = (existingLayer, newLayer) => {
  if (newLayer.title) {
    existingLayer.title = newLayer.title;
  }
  if (existingLayer?.selectedItems && existingLayer?.selectedItems?.length) {
    const currentSelectedItems = JSON.parse(
      JSON.stringify(existingLayer.selectedItems)
    );

    if (!newLayer.selectedItems) return;
    if (newLayer.action == 1) {
      newLayer.selectedItems = appendSelectedItems(
        currentSelectedItems,
        newLayer.selectedItems
      );
    } else {
      newLayer.selectedItems = removeSelectedItems(
        currentSelectedItems,
        newLayer.selectedItems
      );
    }
  }
  return Object.assign(existingLayer, newLayer);
};

const appendSelectedItems = (a, b) => {
  b.forEach((bItem) => {
    let found = a.find(
      (aItem) =>
        aItem.tid === bItem.tid &&
        aItem.tnid === bItem.tnid &&
        aItem.stnid === bItem.stnid
    );
    if (found) {
      found = Object.assign(found, bItem);
    } else {
      a.push(bItem);
    }
  });
  return a;
};

const removeSelectedItems = (a, b) => {
  b.forEach((belem) => {
    const index = a.findIndex((aelem) => {
      if (belem.stnid) {
        return (
          aelem.tid === belem.tid &&
          aelem.tnid === belem.tnid &&
          aelem.stnid === belem.stnid
        );
      } else {
        return aelem.tid === belem.tid && aelem.tnid === belem.tnid;
      }
    });
    if (index >= 0) {
      a.splice(index, 1);
    }
  });

  return a;
};

const getHandles = (req, res) => {
  Handles.find({})
    .then((handles) => {
      res.status(200).send({
        success: true,
        handles,
      });
      return;
    })
    .catch((e) => {
      res.status(500).send({
        success: false,
        error: e,
      });
      return;
    });
};

const searchThirdPartyHandles = (req, res) => {
  const handleName = req.body.name;
  const handleValue = req.body.value;
  const layerID = req.body.layerID;

  handlesLookupInfo.findOne({ handleKey: handleValue }).then((lookup) => {
    if (lookup) {
      res.send({
        success: true,
        ...lookup.toObject(),
      });
    } else {
      processThirdPartyAPI(handleName, handleValue).then((response) => {
        if (!response || response.status == "fail") {
          new handlesLookupInfo({
            handleType: handleName,
            handleValue: null,
            handleKey: handleValue,
            resolved: false,
            layerID: layerID,
          })
            .save()
            .then((response) => {
              res.send({
                success: false,
                error: {
                  code: "NOT_FOUND",
                },
                ...response.toObject(),
              });
            });
          return;
        } else {
          new handlesLookupInfo({
            handleType: handleName,
            handleValue: response,
            handleKey: handleValue,
            resolved: true,
            layerID: layerID,
          })
            .save()
            .then((response) => {
              res.send({
                success: true,
                ...response.toObject(),
              });
            });
        }
      });
    }
  });
};

const saveHandlesInfo = async (req, res) => {
  try {
    let { layerID, handlesInfo } = req.body;
    let layer = await Layer.findOne({ layerID: layerID });

    let processedHandles = await processEachHandles({
      layerID,
      handlesInfo,
      layer,
    });
    layer.updatedAt = Date.now();
    layer.save(); // Save the updated layer

    res.send({
      success: true,
      layer: layer,
      message: "Testing",
    });
  } catch (error) {
    console.log(error);
    res.send({
      success: false,
      message: "Error saving handles",
    });
  }
};

const createNewHandles = (params) => {
  const { handlesInfo, handle, layerID, layer } = params;
  const promises = handlesInfo[handle].map((info) => {
    return new Promise((resolve, reject) => {
      handlesLookupInfo
        .findOne({ lookupHandleId: info.lookupHandleId })
        .then((res) => {
          new handlesLookupInfo({
            handleType: res.handleType,
            layerID: layerID,
            handleValue: res.handleValue,
            handleKey: res.handleKey,
            lookupHandleId: info.lookupHandleId,
          }).save((err, savedResponse) => {
            if (err) {
              console.log("Error saving");
              reject(err);
            } else {
              layer.handles.push(savedResponse._id);
              resolve(layer);
            }
          });
        });
    });
  });
  return Promise.all(promises);
};

const processEachHandles = async (params) => {
  const { handlesInfo, layer, layerID } = params;
  const promises = Object.keys(handlesInfo).map(async (handle) => {
    let params = { handlesInfo, handle, layerID, layer };
    let response = await createNewHandles(params);
    return response;
  });

  return Promise.all(promises);
};

const processThirdPartyAPI = (handleName, handleValue) => {
  switch (handleName) {
    case "IP_ADDRESS": {
      return new Promise(async (resolve, reject) => {
        getIpAddressInfo(handleValue).then((response) => {
          resolve(response);
        });
      });
    }
    case "MAC_ADDRESS": {
      return new Promise(async (resolve, reject) => {
        getMACInfo(handleValue).then((response) => {
          resolve(response);
        });
      });
    }
    default:
      return new Promise((resolve, reject) => {
        resolve(0);
      });
  }
};

const getIpAddressInfo = (handleValue) => {
  return new Promise((resolve, reject) => {
    axios
      .get(`http://ip-api.com/json/${handleValue}`)
      .then((response) => {
        resolve(response.data);
        return;
      })
      .catch((error) => {
        reject(error);
        return;
      });
  });
};

const getMACInfo = async (macAddress) => {
  const response = oui(macAddress);

  if (response) {
    return response.split("\n")[0];
  }
  return 0;
};

const removeHandle = async (req, res) => {
  try {
    const { layerId, lookupHandleId } = req.body;
    const layer = await Layer.findOne({ layerID: layerId });

    // Remove handleID from the handles array in the layer
    layer.handles = layer.handles.filter(
      (handle) => String(handle) !== String(lookupHandleId)
    );

    // Remove handle from the handlesLookupInfo collection
    await handlesLookupInfo.deleteOne({ lookupHandleId: lookupHandleId });

    await layer.save(); // Save the updated layer

    res.send({
      success: true,
      message: "Handle removed successfully",
    });
  } catch (error) {
    console.log(error);
    res.send({
      success: false,
      message: "Error removing handle",
    });
  }
};

const getValidationData = async (req, res) => {
  validationData
    .findOne({
      uniqueID: req.params.searchItem,
    })
    .then((response) => {
      crimePaths
        .find({ parentID: req.params.searchItem })
        .then((crimePathResponse) => {
          const copyObj = JSON.parse(JSON.stringify(response));
          const newObj = Object.assign(copyObj, { path: crimePathResponse });
          console.log("CRIME:: ", newObj);
          res.send({
            success: true,
            response: newObj,
          });
        });
    });
};

const getCrimePaths = (req, res) => {
  crimePaths.findOne({ _id: req.params.searchItem }).then((result) => {
    const newObj = Object.assign(JSON.parse(JSON.stringify(result)), {
      selectedItems: result.path,
      pathID: result._id,
    });
    delete newObj.path;
    delete newObj._id;
    console.log("New Obj:: ", newObj);
    if (result) {
      res.send({
        success: true,
        ...newObj,
      });
    }
  });
};

const fetchHandles = (req, res) => {
  handlesLookupInfo.find({ layerID: req.params.layerID }).then((response) => {
    if (response.length === 0) {
      res.send({
        success: false,
        handles: null,
      });
      return;
    }

    const groupedHandles = {};
    console.log("RESPONSE:: ", response);

    response.forEach((handle) => {
      if (groupedHandles[handle.handleType]) {
        groupedHandles[handle.handleType].push({
          layerId: handle.layerID,
          lookupHandleId: handle.lookupHandleId,
          handleValue: handle.handleValue,
          handleKey: handle.handleKey,
        });
      } else {
        groupedHandles[handle.handleType] = [
          {
            layerId: handle.layerID,
            lookupHandleId: handle.lookupHandleId,
            handleValue: handle.handleValue,
            handleKey: handle.handleKey,
          },
        ];
      }
    });
    res.send({
      success: true,
      handles: groupedHandles,
    });
    return;
  });
};

module.exports = {
  registerUser,
  checkUser,
  getProfile,
  createLayer,
  getAllLayers,
  getLayer,
  updateLayer,
  deleteLayer,
  getHandles,
  searchThirdPartyHandles,
  saveHandlesInfo,
  removeHandle,
  getValidationData,
  getCrimePaths,
  fetchHandles,
};
