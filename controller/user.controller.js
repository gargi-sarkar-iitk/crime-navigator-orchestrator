const db = require("../model/");
const axios = require("axios");
const oui = require("oui");
const User = db.user;
const Layer = db.layers;
const Handles = db.handles;
const lookupHandles = db.lookupHandles;
const handlesLookupInfo = db.handlesLookupInfo;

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
    .limit(limit * 1)
    .skip((page - 1) * limit)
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
      newLayers.map((layer) => delete layer._id);
      res.status(200).send({
        success: true,
        layersList: newLayers,
      });
      return;
    });
};

const getLayer = (req, res) => {
  Layer.find({ userId: req.userId, layerID: req.params.layerID }).exec(
    (err, layer) => {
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
          layer: newLayer,
        });
        return;
      }
      res.status(200).send({
        success: false,
        message: "EMPTY",
      });
    }
  );
};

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
    })
    .catch((e) => {
      res.status(500).send({
        success: false,
        error: e,
      });
    });
};

const searchThirdPartyHandles = (req, res) => {
  const handleName = req.body.name;
  const handleId = req.body.id;
  const handleValue = req.body.value;

  lookupHandles.findOne({ handleKey: handleValue }).then((lookup) => {
    if (lookup) {
      res.send({
        success: true,
        ...lookup.toObject(),
      });
    } else {
      processThirdPartyAPI(handleName, handleId, handleValue).then(
        (response) => {
          if (!response) {
            res.send({
              success: false,
              message: "EMPTY",
            });
            return;
          }
          new lookupHandles({
            handleType: handleName,
            handleId: handleId,
            handleValue: response,
            handleKey: handleValue,
          })
            .save()
            .then((response) => {
              res.send({
                success: true,
                ...response.toObject(),
              });
            });
        }
      );
    }
  });
};

const saveHandlesInfo = (req, res) => {
  let { layerID, handlesInfo } = req.body;
  Layer.findOne({
    layerID: layerID,
  }).then((layer) => {
    Object.keys(handlesInfo).forEach((handle) => {
      console.log("HANDLE:: ", handle);
      handlesInfo[handle].forEach((info) => {
        new handlesLookupInfo({
          handleType: handle,
          layerID: layerID,
          handleInfo: {
            lookupValue: info.value,
            serviceProvider: info.serviceProvider,
            addedOn: info.addedOn,
            locationDetails: {
              address: info.locationDetails.address || "",
              state: info.locationDetails.state || "",
              pincode: info.locationDetails.pincode || "",
            },
          },
        }).save((err, savedResponse) => {
          layer.handles.push(savedResponse._id);
          console.log("LAYER:: ", layer);
          console.log();
          if (err) {
            console.log("Error saving");
            return;
          } else {
            console.log("SAVED:: ", savedResponse);
          }
        });
      });
    });
    res.send({
      success: true,
      layer,
      message: "Testing",
    });
  });
};

const processThirdPartyAPI = (handleName, handleId, handleValue) => {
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
        resolve(response.data.org);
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
};
