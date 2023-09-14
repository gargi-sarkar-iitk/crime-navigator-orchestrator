const mongoose = require("mongoose");

const crimePaths = mongoose.model(
  "crimepaths",
  new mongoose.Schema({
    title: String,
    desc: String,
    reference_links: Array,
    path: Array,
    uniqueId: mongoose.Types.ObjectId,
  })
);

module.exports = crimePaths;
