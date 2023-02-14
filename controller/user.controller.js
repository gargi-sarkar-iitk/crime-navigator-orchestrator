const db = require("../model/");
const User = db.user;

const getProfile = (req, res) => {
  res.status(200).send({
    userId: req.userId,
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

module.exports = { registerUser, getProfile };
