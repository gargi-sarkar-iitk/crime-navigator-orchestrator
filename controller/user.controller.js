const db = require("../model/");
const User = db.user;
const Layer = db.layers;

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
      message: "User is present in DB",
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
        res.send(200).message({
          success: false,
          layersList: [],
          message: "No layers found!",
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
        message: "Layer not found",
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
        // layer.title = req.body.layer.title;
        // layer.description = req.body.layer.description;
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
        res.status(404).send({ message: "Layer not found!" });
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
  const arr = a.concat(b);

  let uniqueArr = arr.filter((obj, index, self) => {
    const result =
      index ===
      self.findIndex(
        (t) => t.tid === obj.tid && t.tnid === obj.tnid && t.stnid === obj.stnid
      );
    return result;
  });

  return uniqueArr;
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

module.exports = {
  registerUser,
  checkUser,
  getProfile,
  createLayer,
  getAllLayers,
  getLayer,
  updateLayer,
  deleteLayer,
};
