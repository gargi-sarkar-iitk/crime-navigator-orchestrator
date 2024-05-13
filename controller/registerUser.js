const db = require("../model/index");
const User = db.user;
const Role = db.role;

const registerUser = (req, res) => {
  const userID = req.userId;

  User.findOne({
    _id: userID,
  }).exec((err, user) => {
    if (err) {
      res.status(500).send({
        message: err,
      });
    }

    if (!user) {
      Role.findOne({ name: "user" }, (err, role) => {
        if (err) {
          res.status(500).send({ message: err });
          return;
        }
        const newUser = new User({
          userId: userID,
          permissionSet: {
            LAYER: 31,
            SEARCH: 31,
            PROFILE: 31,
          },
          roles: [role._id],
        });

        newUser.save((err) => {
          if (err) {
            res.status(500).send({ message: err });
            return;
          }

          res.status(200).send({
            status: true,
            message: "Role added",
          });
          return;
        });
      });
    } else {
      res.send({
        message: "User already registered!",
      });
    }
  });
};

const removeUser = (req, res) => {
  User.findOneAndRemove({ _id: req.userId }).exec((err, response) => {
    if (err) {
      console.log("Error clearing user in DB");
      return;
    }
    res.status(200).send({
      success: true,
      message: "Successfully cleared user from Database",
    });
  });
};

module.exports = { registerUser, removeUser };
