const mongoose = require("mongoose");

const techniqueData = mongoose.model(
  "Techniques",
  new mongoose.Schema({
    title: String,
    id: String,
    parentID: String,
    subtechniques: Array,
  })
);

module.exports = techniqueData;
