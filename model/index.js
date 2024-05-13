const mongoose = require("mongoose");
mongoose.Promise = global.Promise;

const db = {};

db.mongoose = mongoose;

db.user = require("./user.model");
db.role = require("./role.model");
db.layers = require("./layers.model");
db.validationData = require("./validationData");
db.crimepaths = require("./crimePaths");
db.tactics = require("./tacticData");
db.technique = require("./techniqueData");
db.subTechnique = require("./subTechniqueData");
db.HandlesList = require("./HandlesList.model");
db.HandlesData = require("./HandlesData.model");
db.HandlesMetaData = require("./HandlesMetaData.model");
db.digitalArtifacts = require("./digitalArtifacts");

module.exports = db;
