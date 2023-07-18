const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    userId: String,
    // layers: [
    //   {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "Layer",
    //   },
    // ],
  },
  { versionKey: false }
);

const User = mongoose.model("User", UserSchema);

module.exports = User;
