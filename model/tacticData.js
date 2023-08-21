const mongoose = require("mongoose");

const tacticData = mongoose.model(
  "Tactics",
  new mongoose.Schema(
    {
      title: String,
      desc: String,
      techniques: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Techniques",
        },
      ],
    },
    {
      versionKey: false, // Disable the version key
    }
  )
);

module.exports = tacticData;
