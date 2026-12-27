// v1.2 (T7): the token-signing secret comes from the environment.
// v1.0 and v1.1 kept the secret in this file, so it is public. The server refuses
// to start without a secret, with a short one, or with that published value
// (compared by its SHA-256, so the value itself is not repeated here).
const crypto = require("crypto");
require("dotenv").config();

const PUBLISHED_SHA256 = ["ec9c38039d9e5f5b8ccd54fec66373d176e752982917b0fcaf031e2150e034d1"];
const secret = process.env.JWT_SECRET || "";
const digest = crypto.createHash("sha256").update(secret).digest("hex");

if (secret.length < 32 || PUBLISHED_SHA256.includes(digest)) {
  throw new Error(
    "JWT_SECRET must be set to a new random value of at least 32 characters. " +
      "The value published in releases v1.0 and v1.1 must not be used. See README, Security."
  );
}

module.exports = {
  secret,
  jwtExpiration: 2592000,
  jwtRefreshExpiration: 86400,
};
