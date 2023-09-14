const mongoose = require("mongoose");

const validationData = mongoose.model(
  "validations",
  new mongoose.Schema({
    title: String,
    desc: String,
    uniqueId: mongoose.Types.ObjectId,
  })
);

module.exports = validationData;
