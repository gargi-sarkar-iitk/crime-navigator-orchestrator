const mongoose = require("mongoose");

const HandlesDataSchema = new mongoose.Schema(
  {
    handleType: String,
    handleValue: Object,
    handleKey: String,
    lookupHandleId: {
      // Define handleId as a field in the schema
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      auto: true,
    },
    resolved: Boolean,
  },
  { versionKey: false }
);
HandlesDataSchema.pre("save", function (next) {
  // Copy _id to handleId
  this.lookupHandleId = this._id;
  next();
});

const HandlesData = new mongoose.model("HandlesData", HandlesDataSchema);

module.exports = HandlesData;
