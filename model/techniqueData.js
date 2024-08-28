// const mongoose = require("mongoose");

// const techniqueData = mongoose.model(
//   "Techniques",
//   new mongoose.Schema(
//     {
//       title: String,
//       id: String,
//       parentID: String,
//       subtechniques: Array,
//       userDefined: {
//         type: Boolean,
//         default: false,
//       },
//     },
//     {
//       versionKey: false, // Disable the version key
//     }
//   )
// );

// module.exports = techniqueData;


const mongoose = require('mongoose');

const techniqueSchema = new mongoose.Schema({
  title: String,
  id: String,
  parentID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tactic',
  },
  subtechniques: [{
    title: String,
    id: String,
    parentID: String,
  }],
  userDefined: {
    type: Boolean,
    default: false,
  },
}, {
  versionKey: false, // Disable the version key
});

const Technique = mongoose.model('Technique', techniqueSchema);
module.exports = Technique;
