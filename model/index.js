const mongoose = require("mongoose");
mongoose.Promise = global.Promise;

const db = {};

db.mongoose = mongoose;

db.user = require("./user.model");
db.layers = require("./layers.model");
db.validationData = require("./validationData");
db.crimepaths = require("./crimePaths");
db.tactics = require("./tacticData");
db.technique = require("./techniqueData");
db.subTechnique = require("./subTechniqueData");
db.handles = require("./handles");
db.lookupHandles = require("./lookupHandles");
db.handlesLookupInfo = require("./handlesLookupInfo");

module.exports = db;
