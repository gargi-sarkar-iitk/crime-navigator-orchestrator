const db = require("../model/");
const axios = require("axios");
const oui = require("oui");
const User = db.user;
const Layer = db.layers;
const Handles = db.HandlesList;
const HandlesData = db.HandlesData;
const HandlesMetaData = db.HandlesMetaData;
const validationData = db.validationData;
const crimePaths = db.crimepaths;
const techniqueData = db.technique;
const subTechnique = db.subTechnique;
const digitalArtifacts = db.digitalArtifacts;
const layerPermission = require("../config/layerPermission.config");

const getProfile = (req, res) => {
  res.status(200).send({
    success: true,
    userId: req.userId,
  });
};

const checkUser = (req, res) => {
  User.find({ _id: req._id }).exec((err, response) => {
    if (err) {
      res.status(200).send({
        success: false,
        message: "User not found in Database",
      });
      return;
    }
    if (response) {
      res.status(200).send({
        success: true,
        message: "User found in Database",
        response: response,
      });
      return;
    }
  });
};

const registerUser = async (req, res) => {
  const user = await User.findOne({ _id: req.userId });
  if (!user) {
    const newUser = new User({
      userId: req.userId,
      email: req.body.email,
    });
    newUser.save((err, user) => {
      if (err) {
        console.log(err);
        res.status(500).send({ message: err });
        return;
      }
      res
        .status(200)
        .send({ message: "User registered successfully", status: true });
      return;
    });
  } else {
    res.status(200).send({ message: "User already registered", status: true });
    return;
  }
};

const createLayer = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.userId });
    if (!user) {
      res.status(404).send({ message: "User not found" });
      return;
    }
    if (user) {
      const owner = {
        userId: user._id,
        email: user.email,
        permission: layerPermission[req.body.permission],
      };
      const newLayer = new Layer({
        title: req.body.title || "",
        description: req.body.description || "",
        selectedItems: req.body.selectedItems || [],
        userId: user._id,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        ownedBy: [owner],
      });
      const savedLayer = await newLayer.save();
      delete savedLayer._id;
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

const shareLayer = (req, res) => {
  Layer.findOne({ userId: req.userId, layerID: req.params.layerID })
    .then((layer) => {
      if (!layer) {
        res.status(200).send({ success: false, message: "Layer not found" });
        return;
      } else {
        User.findOne({ email: req.body.email }).then((user) => {
          if (!user) {
            res.send({
              success: false,
              message: "User not found",
            });
            return;
          } else {
            const newSharedUser = {
              userId: user._id,
              email: user.email,
              type: req.body.type,
              permission: layerPermission[req.body.type],
            };
            // Make sure the accessedBy array doesn't have duplicate users
            const accessedBy = layer.accessedBy;
            const found = accessedBy.some(
              (accessed) => accessed.email === newSharedUser.email
            );
            if (found) {
              res.status(200).send({
                success: false,
                message: "User already has access to this layer",
              });
              return;
            }
            layer.accessedBy.push(newSharedUser);
            layer.save((err, layer) => {
              if (err) {
                res.status(500).send({
                  success: false,
                  message: "Error sharing layer",
                });
                return;
              }
              res.status(200).send({
                success: true,
                message: "Layer shared successfully",
              });
              return;
            });
          }
        });
      }
    })
    .catch((err) => {
      res.status(500).send({
        success: false,
        message: err,
      });
      return;
    });
};

const removeSharedLayer = (req, res) => {
  Layer.findOne({ userId: req.userId, layerID: req.params.layerID })
    .then((layer) => {
      if (!layer) {
        res.status(200).send({ success: false, message: "Layer not found" });
        return;
      } else {
        const newSharedUser = {
          userId: req.body.userId,
          email: req.body.email,
        };
        // Make sure the accessedBy array doesn't have duplicate users
        const accessedBy = layer.accessedBy;
        const found = accessedBy.some(
          (accessed) => accessed.userId === newSharedUser.userId
        );
        if (!found) {
          res.status(200).send({
            success: false,
            message: "User does not have access to this layer",
          });
          return;
        }
        layer.accessedBy = layer.accessedBy.filter(
          (accessed) => accessed.userId !== newSharedUser.userId
        );
        layer.save((err, layer) => {
          if (err) {
            res.status(500).send({
              success: false,
              message: "Error removing user access",
            });
            return;
          }
          res.status(200).send({
            success: true,
            message: "User access removed successfully",
          });
          return;
        });
      }
    })
    .catch((err) => {
      res.status(500).send({
        success: false,
        message: err,
      });
      return;
    });
};

const getSharedLayers = (req, res) => {
  console.log(req.userId, "USERID");
  Layer.find({ "accessedBy.userId": req.userId }).then((layers) => {
    if (!layers) {
      res.status(200).send({ success: false, message: "Layers not found" });
      return;
    } else {
      const sanitizedLayers = layers.map((layer) => {
        const { accessedBy, ...sanitizedLayer } = layer.toObject();
        return sanitizedLayer;
      });
      res.status(200).send({ success: true, layersList: sanitizedLayers });
      return;
    }
  });
};

const changeLayerPermission = (req, res) => {
  Layer.findOne({ userId: req.userId, layerID: req.params.layerID })
    .then((layer) => {
      if (!layer) {
        res.status(200).send({ success: false, message: "Layer not found" });
        return;
      } else {
        let checkForLayerPermission = layerPermission[req.body.type]
          ? layerPermission
          : 0;
        if (!checkForLayerPermission) {
          res
            .status(200)
            .send({ success: false, message: "Invalid permission" });
          return;
        }

        const newSharedUser = {
          email: req.body.email,
          type: layerPermission,
          permission: layerPermission[req.body.type],
        };
        // Make sure the accessedBy array doesn't have duplicate users
        const accessedBy = layer.accessedBy;
        const found = accessedBy.some(
          (user) => user.email === newSharedUser.email
        );
        console.log(found, "FOUND");
        if (!found) {
          res.status(200).send({
            success: false,
            message: "User does not have access to this layer",
          });
          return;
        }
        layer.accessedBy.forEach((user) => {
          if (user.email === newSharedUser.email) {
            user.permission = newSharedUser.permission;
            user.type = req.body.type;
          }
        });
        layer.save((err, layer) => {
          if (err) {
            res.status(500).send({
              success: false,
              message: "Error changing layer permission",
            });
            return;
          }
          res.status(200).send({
            success: true,
            message: "Layer permission changed successfully",
          });
          return;
        });
      }
    })
    .catch((err) => {
      res.status(500).send({
        success: false,
        message: err,
      });
      return;
    });
};

const getPermissionType = () => {
  switch (type) {
    case "VIEWER":
      return 1;
    case "EDITOR":
      return 2;
  }
};

const fetchUsers = (req, res) => {
  User.find({}).then((response) => {
    if (response.length) {
      res.send({
        success: true,
        response: response,
      });
    } else {
      res.send({
        success: false,
        message: "No users found!",
      });
    }
  });
};

const fetchSharedList = (req, res) => {
  Layer.findOne({ userId: req.userId, layerID: req.params.layerID }).then(
    (layerInfo) => {
      if (!layerInfo) {
        res.status(200).send({ success: false, message: "Layer not found" });
        return;
      } else {
        const sharedList = layerInfo.accessedBy;
        res.status(200).send({ success: true, sharedList: sharedList });
        return;
      }
    }
  );
};

const getAllLayers = (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  Layer.find({ userId: req.userId })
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
        delete layer._id;
      });
      res.status(200).send({
        success: true,
        layersList: newLayers,
      });
    });
};

const getLayer = (req, res) => {
  Layer.find({ layerID: req.params.layerID }).exec((err, layer) => {
    if (err) {
      res
        .status(200)
        .send({ success: false, message: "Error finding a layer" });
      return;
    }
    if (layer && layer.length) {
      const newLayer = JSON.parse(JSON.stringify(layer[0]));
      delete newLayer._id;

      res.status(200).send({
        success: true,
        layer: {
          ...newLayer,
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

const updateLayer = (req, res) => {
  Layer.findOne({
    layerID: req.params.layerID,
  })
    .then((layer) => {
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
        res.status(404).send({ message: "Layer not found", success: false });
        return;
      }
    })
    .catch((error) => {
      res
        .status(500)
        .send({ message: "Error updating a layer", success: false, error });
      return;
    });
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

  HandlesData.findOne({ handleKey: handleValue }).then((lookup) => {
    if (lookup) {
      res.send({
        success: true,
        ...lookup.toObject(),
      });
    } else {
      processThirdPartyAPI(handleName, handleValue)
        .then((response) => {
          if (!response || response.status == "fail") {
            new HandlesData({
              handleType: handleName,
              handleValue: null,
              handleKey: handleValue,
              resolved: false,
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
            new HandlesData({
              handleType: handleName,
              handleValue: response,
              handleKey: handleValue,
              resolved: true,
            })
              .save()
              .then((response) => {
                res.send({
                  success: true,
                  ...response.toObject(),
                });
              });
          }
        })
        .catch((error) => {
          res.send({
            success: false,
            error: {
              code: "NOT_FOUND",
              message: error,
            },
          });
        });
    }
  });
};

const processThirdPartyAPI = (handleName, handleValue) => {
  switch (handleName) {
    case "IP_ADDRESS": {
      return new Promise(async (resolve, reject) => {
        getIpAddressInfo(handleValue)
          .then((response) => {
            resolve(response);
          })
          .catch((error) => {
            reject(error);
          });
      });
    }
    case "MAC_ADDRESS": {
      return new Promise(async (resolve, reject) => {
        getMACInfo(handleValue)
          .then((response) => {
            resolve(response);
          })
          .catch((error) => {
            reject(error);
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
    console.log("IP", checkIfIPV4(handleValue));
    if (checkIfIPV4(handleValue)) {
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
    } else {
      reject("Invalid IP Address");
      return;
    }
  });
};

const getMACInfo = async (macAddress) => {
  return new Promise((resolve, reject) => {
    if (checkIfMAC(macAddress)) {
      const response = oui(macAddress);

      if (response) {
        resolve(response.split("\n")[0]);
        return;
      } else {
        reject("Invalid MAC Address");
        return;
      }
    } else {
      reject("Invalid MAC Address");
      return;
    }
  });
};

const checkIfIPV4 = (ipAddress) => {
  const ipv4Regex =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

  // Example usage:
  if (ipv4Regex.test(ipAddress)) {
    return true;
  } else {
    return false;
  }
};
const checkIfMAC = (MACAddress) => {
  const MACRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;

  // Example usage:
  if (MACRegex.test(MACAddress)) {
    return true;
  } else {
    return false;
  }
};

const saveHandlesInfo = async (req, res) => {
  const { layerID, handlesInfo } = req.body;
  const { userId } = req;
  const errorArray = [];

  processHandlesInfo(handlesInfo)
    .then((handleData) => {
      const uniqueHandles = new Set();
      const promises = [];

      handleData.forEach((handle) => {
        if (!uniqueHandles.has(handle.lookupHandleId)) {
          uniqueHandles.add(handle.lookupHandleId);
          promises.push(
            createHandlesMetaData(userId, layerID, handle)
              .then((savedHandlesMetaData) => {
                console.log("SAVED", savedHandlesMetaData);
              })
              .catch((error) => {
                errorArray.push(error);
              })
          );
        }
      });

      Promise.all(promises)
        .then(() => {
          res.send({
            success: true,
            message: "Successfully saved!",
          });
        })
        .catch((error) => {
          res.send({
            success: false,
            message: error,
          });
        });
    })
    .catch((error) => {
      res.send({
        success: false,
        message: error,
      });
    });
};

const processHandlesInfo = async (handlesInfo) => {
  const promises = [];
  const array = [];
  Object.keys(handlesInfo).forEach(async (handleType) => {
    promises.push(
      new Promise((resolve, reject) => {
        array.push(...handlesInfo[handleType]);
        resolve(handlesInfo[handleType]);
      })
    );
  });
  return Promise.all(array);
};

const createHandlesMetaData = (userId, layerID, handle) => {
  return new Promise((resolve, reject) => {
    HandlesMetaData.findOne({
      layerId: layerID,
      lookupHandleId: handle.lookupHandleId,
    }).then((response) => {
      if (response) {
        reject(handle.lookupHandleId, "Already Found");
        return;
      } else {
        new HandlesMetaData({
          layerId: layerID,
          lookupHandleId: handle.lookupHandleId,
          userId: userId,
        })
          .save()
          .then((response) => {
            resolve(response);
          })
          .catch((error) => {
            reject(error);
          });
      }
    });
  });
};

const removeHandle = async (req, res) => {
  const { layerId, lookupHandleId } = req.body;
  HandlesMetaData.deleteOne({
    layerId: layerId,
    lookupHandleId: lookupHandleId,
  })
    .then((response) => {
      if (response.deletedCount > 0) {
        res.send({
          success: true,
          message: "Successfully removed!",
        });
      } else {
        res.send({
          success: false,
          message: "No record found!",
        });
      }
    })
    .catch((error) => {
      res.send({
        success: false,
        message: error,
      });
    });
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
    if (result) {
      res.send({
        success: true,
        ...newObj,
      });
    }
  });
};

const fetchHandles = (req, res) => {
  const { layerID } = req.params;
  HandlesMetaData.find({ layerId: layerID, userId: req.userId })
    .populate({
      path: "lookupHandleId",
      model: "HandlesData", // Replace "HandlesData" with the actual model name
    })
    .then((response) => {
      const handlesInfo = {};

      response.forEach((document) => {
        const handleType = document.lookupHandleId.handleType;

        if (!handlesInfo[handleType]) {
          handlesInfo[handleType] = [];
        }

        const handleInfo = {
          handleType: document.lookupHandleId.handleType,
          handleValue: document.lookupHandleId.handleValue,
          handleKey: document.lookupHandleId.handleKey,
          lookupHandleId: document.lookupHandleId.lookupHandleId._id,
          resolved: true,
        };

        handlesInfo[handleType].push(handleInfo);
      });

      const formattedResponse = {
        layerID: layerID,
        handlesInfo: handlesInfo,
      };

      res.send({
        success: true,
        handlesInfo: formattedResponse.handlesInfo,
      });
    });
};

const upsertTechnique = (req, res) => {
  const { parentID, id, title, subtechniques } = req.body[0];
  if (!parentID) {
    res.send({
      success: false,
      message: "Parent ID is required",
    });
    return;
  } else {
    techniqueData.findOne({ id: id }).then((response) => {
      console.log(response, "response");
      if (response) {
        if (!response.userDefined) {
          res.send({
            success: false,
            message: "NOT_EDITABLE",
          });
          return;
        }
        response.title = title;
        response.subtechniques = subtechniques;
        response.save().then((response) => {
          if (response) {
            res.send({
              success: true,
              message: "Technique updated successfully",
              techniqueDetails: response,
            });
          }
          return;
        });
      } else {
        techniqueData.find({ parentID: parentID }).then((response) => {
          const newID = generateNewTechniqueID(response);

          const newTechnique = new techniqueData({
            title: title,
            id: newID,
            parentID: parentID,
            subtechniques: subtechniques.map((sub, index) => {
              return {
                title: sub.title,
                id: String(index + 1).padStart(3, "0"),
                parentID: parentID,
              };
            }),
            userDefined: true,
          });

          newTechnique.save().then((newTechnique) => {
            if (newTechnique) {
              newTechnique.subtechniques.forEach((sub) => {
                createSubtechnique({
                  title: sub.title,
                  id: sub.id,
                  parentID: sub.parentID,
                });
              });
              res.send({
                success: true,
                message: "Technique added successfully",
                techniqueDetails: newTechnique,
              });
            }
          });
        });
      }
    });
  }

  // techniqueData.find({ parentID: parentID }).then((response) => {
  //   const newID = generateNewTechniqueID(response);

  //   const newTechnique = new techniqueData({
  //     title: title,
  //     id: newID,
  //     parentID: parentID,
  //     subtechniques: subtechniques,
  //     userDefined: true,
  //   });

  //   newTechnique.save().then((newTechnique) => {
  //     if (newTechnique) {
  //       res.send({
  //         success: true,
  //         message: "Technique added successfully",
  //       });
  //     }
  //   });
  // });
};

const generateNewTechniqueID = (techniques) => {
  const currentLength = techniques?.length;
  const tacticID = techniques[0]?.id?.slice(0, 4);

  const newTechniqueID =
    tacticID +
    String(
      String(currentLength).length === 1
        ? "0" + (currentLength + 1)
        : currentLength + 1
    );

  return newTechniqueID;
};

const createSubtechnique = (subtechnique) => {
  return new Promise((resolve, reject) => {
    resolve(
      new subTechnique({
        title: subtechnique.title,
        id: subtechnique.id,
        parentID: subtechnique.parentID,
      })
        .save()
        .then((response) => {
          if (response) {
            console.log(response, "SAVED SUBTECHNIQUE");
          }
        })
    );
  });
};

const listDigitalArtifacts = (req, res) => {
  digitalArtifacts.find({}).then((response) => {
    res.send({
      success: true,
      response: response,
    });
  });
};

const createDigitalArtifact = (req, res) => {
  const { title, dataContent } = req.body;

  console.log(req.userId, title, "USERID");
  const newDigitalArtifact = new digitalArtifacts({
    title: title,
    dataContent: dataContent,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    createdBy: String(req.userId),
  });

  newDigitalArtifact.save().then((response) => {
    if (response) {
      res.send({
        success: true,
        response: response,
      });
    }
  });
};

const getDigitalArtifact = (req, res) => {
  const { artifactID } = req.params;
  digitalArtifacts
    .findOne({ _id: artifactID })
    .then((response) => {
      if (response) {
        res.send({
          success: true,
          response: response,
        });
        return;
      } else {
        res.send({
          success: false,
          message: "No record found",
        });
        return;
      }
    })
    .catch((error) => {
      res.send({
        success: false,
        message: error,
      });
    });
};

const updateDigitalArtifact = (req, res) => {
  const { title, dataContent, flowChart } = req.body;
  const { artifactID } = req.params;
  digitalArtifacts
    .findOne({ _id: artifactID })
    .then((response) => {
      if (response) {
        response.title = title;
        response.dataContent = dataContent;
        response.updatedAt = Date.now();
        response.flowChart = flowChart;
        response.save().then((response) => {
          if (response) {
            res.send({
              success: true,
              response: response,
            });
          }
        });
      } else {
        res.send({
          success: false,
          message: "No record found",
        });
      }
    })
    .catch((error) => {
      res.send({
        success: false,
        message: error,
      });
    });
};

const deleteDigitalArtifact = (req, res) => {
  const { artifactID } = req.params;
  digitalArtifacts
    .findOneAndDelete({ _id: artifactID })
    .then((response) => {
      if (response) {
        res.send({
          success: true,
          message: "Record deleted successfully",
        });
      } else {
        res.send({
          success: false,
          message: "No record found",
        });
      }
    })
    .catch((error) => {
      res.send({
        success: false,
        message: error,
      });
    });
};

// digitalArtifacts.findOne({ _id: artifactID }).then((response) => {

module.exports = {
  registerUser,
  checkUser,
  getProfile,
  createLayer,
  getAllLayers,
  getLayer,
  updateLayer,
  deleteLayer,
  shareLayer,
  removeSharedLayer,
  getSharedLayers,
  changeLayerPermission,
  fetchUsers,
  fetchSharedList,
  getHandles,
  searchThirdPartyHandles,
  saveHandlesInfo,
  removeHandle,
  getValidationData,
  getCrimePaths,
  fetchHandles,
  upsertTechnique,
  listDigitalArtifacts,
  createDigitalArtifact,
  getDigitalArtifact,
  updateDigitalArtifact,
  deleteDigitalArtifact,
};
