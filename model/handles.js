const mongoose = require("mongoose");

const Handle = mongoose.model(
  "Handle",
  new mongoose.Schema(
    {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        default: mongoose.Types.ObjectId,
      },
      Name: String,
      desc: String,
      title: String,
    },
    { versionKey: false }
  )
);

module.exports = Handle;
