const mongoose = require("mongoose");

const HandlesMetaDataSchema = new mongoose.Schema(
  {
    layerId: {
      // Define handleId as a field in the schema
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      auto: true,
    },
    userId: {
      // Define handleId as a field in the schema
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      auto: true,
    },
    lookupHandleId: {
      // Define handleId as a field in the schema
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      auto: true,
    },
  },
  { versionKey: false }
);

const HandlesMetaData = new mongoose.model(
  "HandlesMetaData",
  HandlesMetaDataSchema
);

module.exports = HandlesMetaData;
