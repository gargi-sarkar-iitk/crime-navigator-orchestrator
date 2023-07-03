const mongoose = require("mongoose");

const handlesLookupInfo = new mongoose.model(
  "handlesLookupInfo",
  new mongoose.Schema({
    handleType: String,
    layerID: String,
    lookupValue: String,
    serviceProvider: String,
    addedOn: Number,
    address: String,
    state: String,
    pincode: String,
  })
);

module.exports = handlesLookupInfo;
