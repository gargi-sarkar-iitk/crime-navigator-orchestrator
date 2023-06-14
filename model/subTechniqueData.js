const mongoose = require("mongoose");

const subTechniqueData = mongoose.model(
  "SubTechniques",
  new mongoose.Schema({
    title: String,
    id: String,
    parentID: String,
  })
);

module.exports = subTechniqueData;
