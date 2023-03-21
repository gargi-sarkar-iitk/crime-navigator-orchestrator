const db = require("../model/");
const User = db.user;
const Layer = db.layers;

const getProfile = (req, res) => {
  res.status(200).send({
    userId: req.userId,
  });
};

const createLayer = (req, res) => {
  User.findOne({ userId: req.userId }).exec((err, user) => {
    if (err) {
      res.status(404).send({ message: "User not found" });
      return;
    } else {
      if (user.layers) {
        const newLayer = new Layer({
          title: req.body.title,
          description: req.body.description,
          selectedItems: req.body.selectedItems,
          userId: user.userId,
        });
        newLayer.save((err, layerInfo) => {
          if (err) {
            res.status(500).send({ message: "Error saving a layer" });
            return;
          }
          user.layers.push(layerInfo);
          user.save((err, savedUserInfo) => {
            if (err) {
              res.status(500).send(err);
              return;
            }
            if (savedUserInfo) res.status(200).send(layerInfo);
            return;
          });
        });
      }
    }
  });
};
const getAllLayers = (req, res) => {
  Layer.find({ userId: req.userId }).exec((err, layers) => {
    if (err) {
      res.status(500).send({ message: "Error finding layers" });
      return;
    }
    res.status(200).send({
      layers,
    });
    return;
  });
};

const getLayer = (req, res) => {
  Layer.find({ userId: req.userId, _id: req.params.layerID }).exec(
    (err, layer) => {
      if (err) {
        res.status(500).send({ message: "Error finding a layer" });
        return;
      }
      res.status(200).send({
        layer,
      });
      return;
    }
  );
};

const updateLayer = (req, res) => {
  Layer.findOneAndUpdate(
    { userId: req.userId, _id: req.params.layerID },
    {},
    { upsert: true },
    (err, layer) => {
      if (err) {
        res.status(500).send({ message: "Error finding a layer" });
        return;
      }
      if (layer?.length) {
        Object.assign(layer, req.body.layer);
        layer.save((err, layerInfo) => {
          if (err) {
            res.status(500).send({ message: "Error updating a layer" });
            return;
          }
          if (layerInfo) {
            res.status(200).send(layerInfo);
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
    { userId: req.userId, _id: req.params.layerID },
    (err, data) => {
      if (err) {
        res.status(500).send({
          message: "Error finding a layer",
        });
        return;
      }
      if (data) {
        res.status(200).send({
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

module.exports = {
  registerUser,
  getProfile,
  createLayer,
  getAllLayers,
  getLayer,
  updateLayer,
  deleteLayer,
};
