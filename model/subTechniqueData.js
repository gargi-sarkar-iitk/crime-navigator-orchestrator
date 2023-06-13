const mongoose = require("mongoose");

const subTechniqueData = mongoose.model(
  "subTechniques",
  new mongoose.Schema({
    title: String,
    id: String,
    parentID: String,
  })
);

module.exports = subTechniqueData;
