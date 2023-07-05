const mongoose = require("mongoose");

const handlesLookupInfoSchema = new mongoose.Schema(
  {
    handleType: String,
    layerID: String,
    handleValue: Object,
    handleKey: String,
    lookupHandleId: {
      // Define handleId as a field in the schema
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      auto: true,
    },
  },
  { versionKey: false }
);
handlesLookupInfoSchema.pre("save", function (next) {
  // Copy _id to handleId
  this.lookupHandleId = this._id;
  next();
});

const handlesLookupInfo = new mongoose.model(
  "handles-lookup-info",
  handlesLookupInfoSchema
);

module.exports = handlesLookupInfo;
