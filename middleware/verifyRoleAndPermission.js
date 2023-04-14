const axios = require("axios").create();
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
        res.status(500).send({ message: "ROLES AND PERMISSION is DOWN" });
        return;
      });
  };
};

module.exports = { verifyRoleAndPermission };
