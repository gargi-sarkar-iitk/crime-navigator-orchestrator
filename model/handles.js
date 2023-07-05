const mongoose = require("mongoose");

const handleSchema = new mongoose.Schema(
  {
    handleType: String,
    handleDesc: String,
    handleTitle: String,
    handleId: {
      // Define handleId as a field in the schema
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      auto: true,
    },
  },
  { versionKey: false }
);

handleSchema.pre("save", function (next) {
  // Copy _id to handleId
  this.handleId = this._id;
  next();
});

const Handle = mongoose.model("handles-list", handleSchema);

module.exports = Handle;
