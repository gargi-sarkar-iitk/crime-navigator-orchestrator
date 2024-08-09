const mongoose = require("mongoose");

const digitalArtifactsSchema = new mongoose.Schema({
  title: {
    type: String,
    default: "",
  },
  dataContent: {
    type: String,
    default: "",
  },
  createdAt: {
    type: String,
    default: "",
  },
  updatedAt: {
    type: String,
    default: "",
  },
  createdBy: {
    type: String,
    default: "",
  },
  flowChart: {
    type: Object,
    default: {},
  },
});

const digitalArtifacts = mongoose.model(
  "digitalArtifacts",
  digitalArtifactsSchema
);

module.exports = digitalArtifacts;
