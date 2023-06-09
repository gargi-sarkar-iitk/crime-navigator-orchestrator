const db = require("../model/index");
const validationData = db.validationData;
const crimePaths = db.crimepaths;

const searchItems = async (req, res) => {
  await crimePaths
    .find({
      title: {
        $regex: `${req.params.searchItem}`,
        $options: "i",
      },
    })
    .then((searchResults) => {
      getCrimepathResults(searchResults).then((result) => {
        getValidationResults(result).then((final) => {
          res.status(200).send(final);
        });
      });

      return;
    });
};

const getCrimepathResults = (searchResults) => {
  return new Promise((resolve, reject) => {
    const hashMap = {};
    searchResults.forEach(async (result) => {
      if (hashMap[result.parentID]) {
        hashMap[result.parentID].push(result);
      } else {
        hashMap[result.parentID] = [];
        hashMap[result.parentID].push(result);
      }
    });
    resolve(hashMap);
  });
};

const getValidationResults = async (hashMap, path) => {
  return new Promise(async (resolve, reject) => {
    const finalresult = [];
    for (let [key, value] of Object.entries(hashMap)) {
      await validationData.find({ uniqueID: key }).then((data) => {
        if (!data[0]) {
          reject(false);
        }

        finalresult.push({
          title: data[0].title,
          desc: data[0].desc,
          path: value,
        });
      });
    }
    resolve(finalresult);
  });
};

module.exports = { searchItems };
