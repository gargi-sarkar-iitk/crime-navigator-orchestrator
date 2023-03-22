const mongoose = require("mongoose");

const User = mongoose.model(
  "User",
  new mongoose.Schema(
    {
      userId: String,
      layers: [
        {
          type: mongoose.Types.ObjectId,
          ref: "Layer",
          unique: true,
        },
      ],
    },
    { versionKey: false }
  )
);

module.exports = User;
