const mongoose = require("mongoose");

const handlesLookupInfo = new mongoose.model(
  "handles-lookup-info",
  new mongoose.Schema({
    handleType: String,
    layerID: String,
    handleValue: Object,
    handleKey: String,
    lookupHandleId: String,
  })
);

module.exports = handlesLookupInfo;
