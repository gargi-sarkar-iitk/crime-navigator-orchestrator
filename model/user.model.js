const mongoose = require("mongoose");

const User = mongoose.model(
  "User",
  new mongoose.Schema({
    userId: String,
    layers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Layer",
      },
    ],
  })
);

module.exports = User;
