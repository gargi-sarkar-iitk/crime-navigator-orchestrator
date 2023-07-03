const mongoose = require("mongoose");

const Layer = mongoose.model(
  "Layer",
  new mongoose.Schema(
    {
      title: String,
      layerID: {
        type: mongoose.Types.ObjectId,
        default: mongoose.Types.ObjectId,
        required: true,
        unique: true,
      },
      createdAt: String,
      updatedAt: String,
      description: String,
      userId: String,
      selectedItems: Array,
      handles: [
        {
          type: mongoose.Types.ObjectId,
          ref: "handlesLookupInfo",
          unique: true,
        },
      ],
    },
    { versionKey: false }
  )
);

module.exports = Layer;
