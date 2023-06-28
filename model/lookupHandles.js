const mongoose = require("mongoose");

const lookupHandles = mongoose.model(
  "lookupHandles",
  new mongoose.Schema(
    {
      handleType: String,
      handleId: String,
      handleValue: String,
      handleKey: String,
    },
    { versionKey: false }
  )
);

module.exports = lookupHandles;
