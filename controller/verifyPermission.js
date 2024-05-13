const db = require("../model/index");
const privilegesConfig = require("../config/privilege.config");
const User = db.user;

const checkPermission = (req, res) => {
  User.findOne({
    _id: req.userId,
  }).exec((err, user) => {
    if (err) {
      res.status(500).send({
        message: err,
      });
      return;
    }
    if (!user) {
      res.status(500).send({
        message: "User not found!",
      });
      return;
    }
    if (
      user.permissionSet &&
      user.permissionSet.hasOwnProperty(req.body.permission)
    ) {
      if (
        user.permissionSet &&
        (privilegesConfig[req.body.type] &
          user.permissionSet[req.body.permission]) ===
          privilegesConfig[req.body.type]
      ) {
        res.status(200).send({
          status: true,
        });
        return;
      } else {
        res.status(200).send({
          message: "No permission!",
        });
        return;
      }
    }
    res.send({
      success: false,
      message: "Permission not found",
    });
    return;
  });
};
const addPermission = (req, res) => {
  User.findOne({
    _id: req.body.userId,
  }).exec((err, user) => {
    if (err) {
      res.status(500).send({
        message: err,
      });
      return;
    }
    if (!user) {
      res.status(500).send({
        message: "User not found!",
      });
      return;
    }
    if (!user.permissionSet) {
      user.permissionSet = {};
    }

    Object.assign(user.permissionSet, req.body.permissionSet);
    user.markModified("permissionSet");
    user.save((err, user) => {
      if (err) {
        res.status(500).send({
          message: err,
        });
        return;
      }
      if (user) {
        res.status(200).send({
          status: true,
          message: "Permission Added",
        });
        return;
      }
    });
  });
};
const deletePermission = (req, res) => {
  User.findOne({
    _id: req.body.userId,
  }).exec((err, user) => {
    if (err) {
      res.status(500).send({
        message: err,
      });
      return;
    }
    if (!user) {
      res.status(500).send({
        message: "User not found!",
      });
      return;
    }
    if (
      user.permissionSet &&
      user.permissionSet.hasOwnProperty(req.body.permission)
    ) {
      delete user.permissionSet[req.body.permission];
      user.markModified("permissionSet");
      user.save((err, user) => {
        if (err) {
          res.status(500).send({
            message: err,
          });
          return;
        }
        if (user) {
          res.status(200).send({
            status: true,
            message: "Permission deleted!",
          });
          return;
        }
      });
    } else {
      res.status(500).send({
        message: "Permission not found",
      });
    }
  });
};
const updatePermission = (req, res) => {
  User.findOne({
    _id: req.body.userId,
  }).exec((err, user) => {
    if (err) {
      res.status(500).send({
        message: err,
      });
      return;
    }
    if (!user) {
      res.status(500).send({
        message: "User not found!",
      });
      return;
    }
    if (
      user.permissionSet &&
      user.permissionSet.hasOwnProperty(req.body.permission)
    ) {
      user.permissionSet[req.body.permission] = req.body.permissionCode;
      user.markModified("permissionSet");
      user.save((err, user) => {
        if (err) {
          res.status(500).send({
            message: err,
          });
        }
        if (user) {
          res.status(200).send({
            status: true,
            message: "Permission updated",
          });
        }
        return;
      });
    } else {
      res.status(500).send({
        message: "Permission not found",
      });
    }
  });
};

const checkUser = (req, res) => {
  User.find({ _id: req.userId }).exec((err, response) => {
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

module.exports = {
  checkPermission,
  addPermission,
  deletePermission,
  updatePermission,
  checkUser,
};
