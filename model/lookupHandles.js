const mongoose = require("mongoose");

const lookupHandlesSchema = new mongoose.Schema(
  {
    handleType: String,
    handleValue: Object,
    handleKey: String,
    resolved: {
      type: Boolean,
      default: false,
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
lookupHandlesSchema.pre("save", function (next) {
  // Copy _id to handleId
  this.lookupHandleId = this._id;
  next();
});

const lookupHandles = mongoose.model("lookup-handles", lookupHandlesSchema);

module.exports = lookupHandles;
