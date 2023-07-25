const axios = require("axios").create();
const db = require("../model/");
const Layer = db.layers;
const PERMISSION = require("../config/privilege.config");

const verifyRoleAndPermission = (permission, type) => {
  return async (req, res, next) => {
    let token = req.headers["x-access-token"];

    if (!token) {
      return res.status(403).send({ message: "No token provided!" });
    }

    axios
      .post(
        `${process.env.ROLES_BASE_URL}/checkPermission`,
        {
          permission: permission,
          type: type,
        },
        {
          headers: {
            "x-access-token": `${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      )
      .then((response) => {
        if (response.data.status) {
          next();
          return;
        }
        res.status(500).send({
          message: "No Privilege",
        });
        return;
      })
      .catch((err) => {
        res.status(500).send({ message: err });
        return;
      });
  };
};

const verifyPermissionBit = (type) => {
  return async (req, res, next) => {
    console.log("verifyPermissionBit");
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
              console.log(userInfo, "userInfo");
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
