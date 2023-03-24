const mongoose = require("mongoose");

const validationData = mongoose.model(
  "validations",
  new mongoose.Schema({
    title: String,
    desc: String,
    uniqueID: String,
  })
);

module.exports = validationData;
