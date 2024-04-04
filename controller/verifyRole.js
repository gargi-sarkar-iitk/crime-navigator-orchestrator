const db = require("../model/index");
const User = db.user;
const Role = db.role;

const createRole = (req, res) => {
  const targetUserId = req.body.userId;

  User.findOne({
    _id: targetUserId,
  }).exec((err, user) => {
    if (err) {
      res.status(500).send({
        message: err,
      });
    }

    if (!user) {
      res.status(500).send({
        message: "User not found",
      });
    } else {
      if (req.body.roles) {
        Role.find(
          {
            name: { $in: req.body.roles },
          },
          (err, roles) => {
            if (err) {
              res.status(500).send({ message: err });
              return;
            }
            user.roles = roles.map((role) => role._id);
            user.save((err, user) => {
              if (err) {
                res.status(500).send({ message: err });
                return;
              }
              res.send({
                status: true,
                message: `Roles were added successfully to user: ${targetUserId}`,
              });
            });
          }
        );
      }
    }
  });
};

const verifyRole = (roleType) => {
  return (req, res, next) => {
    const userID = req.userId;

    User.findOne({
      _id: userID,
    }).exec((err, user) => {
      if (err) {
        res.status(500).send({
          message: err,
        });
      }

      if (user) {
        Role.find(
          {
            _id: { $in: user.roles },
          },
          (err, roles) => {
            if (err) {
              res.status(500).send({ message: err });
              return;
            }
            for (let i = 0; i < roles.length; i++) {
              if (roles[i].name === roleType) {
                next();
                return;
              }
            }
            res.status(403).send({ message: `Require ${roleType} Role!` });
            return;
          }
        );
      } else {
        res.status(404).send({
          message: "User not found!",
        });
      }
    });
  };
};

const removeRole = (req, res) => {
  const targetUserId = req.body.userId;
  const roles = req.body.roles;

  User.findOne({
    _id: targetUserId,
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
    if (roles.length) {
      let onDeletion = new Promise((resolve, reject) => {
        roles.forEach(async (inputRole) => {
          await Role.findOne({
            name: inputRole,
          }).exec((err, role) => {
            if (err) {
              res.status(500).send({
                message: err,
              });
              return;
            }

            if (role) {
              let index = user.roles.findIndex(
                (elem) => String(elem) == String(role._id)
              );

              if (index >= 0) {
                user.roles.splice(index, 1);
                user.save();
              }
            }
          });
        });
        resolve(true);
      });
      onDeletion.then(() => {
        res.status(200).send({
          message: "Roles deleted",
        });
        return;
      });
    } else {
      res.status(404).send({
        message: "Role not found",
      });
      return;
    }
  });
};

module.exports = {
  verifyRole,
  createRole,
  removeRole,
};
