const mongoose = require("mongoose");

const locationDetails = new mongoose.Schema({
  address: String,
  state: String,
  pincode: String,
});

const handleInfo = new mongoose.Schema({
  lookupValue: String,
  serviceProvider: String,
  addedOn: Number,
  locationDetails: locationDetails,
});

const handlesLookupInfo = new mongoose.model(
  "handlesLookupInfo",
  new mongoose.Schema({
    handleType: String,
    layerID: String,
    handleInfo: handleInfo,
  })
);

module.exports = handlesLookupInfo;
