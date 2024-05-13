const db = require("../model/");
const Layer = db.layers;
const User = db.user;
const PERMISSION = require("../config/privilege.config");

const verifyRoleAndPermission = (permission, type) => {
  return async (req, res, next) => {
    let token = req.headers["x-access-token"];

    if (!token) {
      return res.status(403).send({ message: "No token provided!" });
    }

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
      if (user.permissionSet && user.permissionSet.hasOwnProperty(permission)) {
        if (
          user.permissionSet &&
          (PERMISSION[type] & user.permissionSet[permission]) ===
            PERMISSION[type]
        ) {
          next();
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
};

const verifyPermissionBit = (type) => {
  return async (req, res, next) => {
    Layer.findOne({ "ownedBy.userId": req.userId }).then((layerInfo) => {
      if (layerInfo) {
        const userInfo = layerInfo.ownedBy.find((item) => {
          return item.userId == req.userId;
        });

        const permissionGranted = userInfo.permission & PERMISSION[type];
        if (permissionGranted) {
          next();
        }
      } else {
        Layer.findOne({ "accessedBy.userId": req.userId }).then(
          (accessedlayerInfo) => {
            if (accessedlayerInfo) {
              const userInfo = accessedlayerInfo.accessedBy.find((item) => {
                return item.userId == req.userId;
              });
              const permissionGranted = userInfo.permission & PERMISSION[type];
              if (permissionGranted) {
                next();
              } else {
                res.send({
                  success: false,
                  message: `No Permission, you need ${type} permission`,
                });
              }
            } else {
              res.send({
                success: false,
                message: `You don't have access to this layer`,
              });
            }
          }
        );
      }
    });
  };
};

module.exports = { verifyRoleAndPermission, verifyPermissionBit };
