const mongoose = require("mongoose");

const lookupHandles = mongoose.model(
  "lookupHandles",
  new mongoose.Schema(
    {
      lookupType: String,
      lookupId: String,
      lookupValue: String,
      lookupKey: String,
    },
    { versionKey: false }
  )
);

module.exports = lookupHandles;
