const mongoose = require("mongoose");
const uuid = require("uuid");
const UserSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
    },
    email: {
      type: String,
    },
  },
  { versionKey: false }
);

const User = mongoose.model("Users", UserSchema);

module.exports = User;
