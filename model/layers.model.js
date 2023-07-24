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
      ownedBy: [
        {
          userId: String,
          email: String,
          permission: Number,
        },
      ],
      accessedBy: [
        {
          userId: String,
          email: String,
          type: {
            type: String,
            default: "VIEWER",
          },
          permission: {
            type: Number,
            default: 1,
          },
        },
      ],
    },
    { versionKey: false }
  )
);

module.exports = Layer;
