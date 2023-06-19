const mongoose = require("mongoose");

const techniqueData = mongoose.model(
  "Techniques",
  new mongoose.Schema(
    {
      title: String,
      id: String,
      parentID: String,
      subtechniques: Array,
    },
    {
      versionKey: false, // Disable the version key
    }
  )
);

module.exports = techniqueData;
