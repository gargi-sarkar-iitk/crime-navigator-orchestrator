const db = require("../model/index");
const User = db.user;
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config/auth.config");

const signUp = (req, res, next) => {
  const newUser = new User({
    email: req.body.email,
    password: bcrypt.hashSync(req.body.password, 8),
    inSync: false,
  });

  newUser.save(async (err, user) => {
    if (err) {
      res.status(500).send({
        success: false,
        message: err,
      });
    }
    if (user) {
      res.status(200).send({
        id: newUser._id,
        email: newUser.email,
        message: "User successfully created..!",
      });
    }
  });
};

const signIn = (req, res) => {
  User.findOne({
    email: req.body.email,
  }).exec(async (err, user) => {
    if (err) {
      res.send({
        message: err,
      });
      return;
    }
    if (!user) {
      res.status(402).send({
        message: "User not found",
      });
      return;
    }

    if (!req?.body?.password) {
      res.status(402).send({
        message: "Password is required",
      });
      return;
    }

    console.log("Password is valid:: ", req.body);
    let passwordIsValid = bcrypt.compareSync(
      String(req?.body?.password),
      user.password ? user.password : ""
    );

    if (!passwordIsValid) {
      res.status(402).send({
        message: "Password is incorrect",
      });
      return;
    }

    let token = jwt.sign({ id: user.id }, config.secret, {
      expiresIn: config.jwtExpiration,
    });

    res.status(200).send({
      id: user._id,
      username: user.username,
      email: user.email,
      accessToken: token,
      privilege: user.privilege,
    });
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
      message: "Successfully cleared user from Auth Database",
    });
    return;
  });
};

module.exports = { signUp, signIn, removeUser };
