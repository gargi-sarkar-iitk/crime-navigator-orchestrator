const mongoose = require("mongoose");

const tacticData = mongoose.model(
  "Tactics",
  new mongoose.Schema({
    title: String,
    desc: String,
  })
);

module.exports = tacticData;
