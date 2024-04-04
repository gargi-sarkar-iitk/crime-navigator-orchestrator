const jwt = require("jsonwebtoken");
const config = require("../config/auth.config.js");
const { TokenExpiredError } = jwt;

const catchError = (err, res) => {
  if (err instanceof TokenExpiredError) {
    console.log("ERROR");
    res
      .status(401)
      .send({ message: "Unauthorized! Access Token was expired!" });
    return;
  } else {
    res.status(401).send({ status: false, message: "Unauthorized!" });
    return;
  }
};
const verifyToken = (req, res, next) => {
  let token = req.headers["x-access-token"];

  if (!token) {
    res.status(403).send({ message: "No token provided!" });
    return;
  }
  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      catchError(err, res);
      return;
    } else {
      req.userId = decoded.id;
      next();
    }
  });
};

module.exports = { verifyToken };
