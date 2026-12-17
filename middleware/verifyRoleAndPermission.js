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

// Checks the caller's permission on the layer named in the URL
// (req.params.layerID). The released version looked up *any* layer the caller
// owned, so owning one layer granted access to every layer, and getLayer /
// updateLayer do not re-check ownership.
const verifyPermissionBit = (type) => {
  return async (req, res, next) => {
    try {
      const layer = await Layer.findOne({ layerID: req.params.layerID });
      if (!layer) {
        return res.status(404).send({ success: false, message: "Layer not found" });
      }
      const uid = String(req.userId);
      const entry =
        (layer.ownedBy || []).find((item) => String(item.userId) === uid) ||
        (layer.accessedBy || []).find((item) => String(item.userId) === uid);
      if (entry && (Number(entry.permission) & PERMISSION[type]) === PERMISSION[type]) {
        return next();
      }
      return res.status(403).send({
        success: false,
        message: `No Permission, you need ${type} permission on this layer`,
      });
    } catch (err) {
      return res.status(500).send({ success: false, message: "Permission check failed" });
    }
  };
};

module.exports = { verifyRoleAndPermission, verifyPermissionBit };
