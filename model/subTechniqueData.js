const mongoose = require("mongoose");

const subTechniqueData = mongoose.model(
  "SubTechniques",
  new mongoose.Schema(
    {
      title: String,
      id: String,
      parentID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Technique',
      },
    },
    {
      versionKey: false, // Disable the version key
    }
  )
);

module.exports = subTechniqueData;
