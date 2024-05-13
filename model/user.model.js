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
    password: {
      type: String,
    },
    permissionSet: {
      type: Object,
    },
    inSync: {
      type: Boolean,
    },
    roles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
  },
  { versionKey: false }
);

const User = mongoose.model("Users", UserSchema);

module.exports = User;
