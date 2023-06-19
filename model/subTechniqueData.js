const mongoose = require("mongoose");

const subTechniqueData = mongoose.model(
  "SubTechniques",
  new mongoose.Schema(
    {
      title: String,
      id: String,
      parentID: String,
    },
    {
      versionKey: false, // Disable the version key
    }
  )
);

module.exports = subTechniqueData;
