const db = require("../model/index");
const validationData = db.validationData;
const crimePaths = db.crimepaths;
const subTechniques = db.subTechnique;
const techniques = db.technique;
const navDummy = require("../model/navigator-data");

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

const searchSubtechniqe = async (req, res) => {
  // await subTechniques
  //   .find({
  //     title: {
  //       $regex: `${req.params.searchItem}`,
  //       $options: "i",
  //     },
  //   })
  //   .then((searchResults) => {
  //     res.send({
  //       result: searchResults,
  //     });
  //   });
  // const db = client.db("Orch");
  await subTechniques
    .aggregate([
      {
        $match: {
          title: {
            $regex: req.params.searchItem,
            $options: "i",
          },
        },
      },
      {
        $group: {
          _id: "$parentID",
          subtechniques: { $push: "$$ROOT" },
        },
      },
    ])
    .then((searchResults) => {
      if (!searchResults) {
        res.send({
          success: false,
          message: "EMPTY",
        });
      }
      searchResults.forEach(async (searchResult) => {
        const techniqueInfo = await getTechnique(searchResult._id);
        searchResult.title = techniqueInfo.title;
      });
      res.send({
        result: searchResults,
      });
    })
    .catch((err) => {
      console.log("Error executing MongoDB query:", err);
    });
};

const getTechnique = async (techniqueId) => {
  await techniques
    .find({
      _id: techniqueId,
    })
    .then((technique) => {
      return technique;
    });
};

const searchSubtechniqeDummy = (req, res) => {
  res.status(200).send({
    success: true,
    ...navDummy,
  });
};

module.exports = { searchItems, searchSubtechniqe, searchSubtechniqeDummy };
