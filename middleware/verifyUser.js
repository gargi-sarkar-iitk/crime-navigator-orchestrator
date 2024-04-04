const db = require("../model/index");
const User = db.user;
const jwt = require("jsonwebtoken");
const config = require("../config/auth.config");
const bcrypt = require("bcryptjs");

const checkDuplicateUsernameOrEmail = (req, res, next) => {
  User.findOne({
    email: req.body.email,
  }).exec(async (err, user) => {
    if (err) {
      res.status(500).send({ message: err });
      return;
    }
    if (user) {
      res
        .status(400)
        .send({ success: false, message: "Email is already in use" });
      return;
    } else {
      next();
    }
  });
};

module.exports = { checkDuplicateUsernameOrEmail };
