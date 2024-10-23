// const mongoose = require("mongoose");

// const tacticData = mongoose.model(
//   "Tactics",
//   new mongoose.Schema(
//     {
//       title: String,
//       desc: String,
//       techniques: [
//         {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: "Techniques",
//         },
//       ],
//     },
//     {
//       versionKey: false, // Disable the version key
//     }
//   )
// );

// module.exports = tacticData;


const mongoose = require('mongoose');
const Technique = require('./techniqueData'); // Ensure this path is correct

const tacticSchema = new mongoose.Schema({
  title: String,
  desc: String,
  
  techniques: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Technique',
  }],
}, {
  versionKey: false, // Disable the version key
});

const Tactic = mongoose.model('Tactic', tacticSchema);
module.exports = Tactic;
