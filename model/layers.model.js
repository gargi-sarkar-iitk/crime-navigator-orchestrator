const mongoose = require("mongoose");

const Layer = mongoose.model(
  "Layer",
  new mongoose.Schema({
    title: String,
    description: String,
    userId: String,
    selectedItems: [
      {
        tid: Number,
        tnid: Number,
        stnid: Number,
      },
    ],
  })
);

module.exports = Layer;
