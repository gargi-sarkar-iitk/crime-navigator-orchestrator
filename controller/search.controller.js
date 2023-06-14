const db = require("../model/index");
const validationData = db.validationData;
const crimePaths = db.crimepaths;
const subTechniques = db.subTechnique;
const techniques = db.technique;
const tactics = db.tactics;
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

// const searchNavigation = async (req, res) => {
//   const technique = searchTechnique(req.params.searchItem, res);
//   const subtechnique = searchSubTechnique(req.params.searchItem, res);
// };

const searchTechnique = (req, res, next) => {
  techniques
    // .find({
    //   title: {
    //     $regex: searchItem,
    //     $options: "i",
    //   },
    // })
    .aggregate([
      {
        $match: {
          title: {
            $regex: `${req.params.searchItem}`,
            $options: "i",
          },
        },
      },
      {
        $group: {
          _id: "$parentID",
          techniques: { $push: "$$ROOT" },
        },
      },
    ])
    .then((results) => {
      processTechniqueResult(results).then((finalResult) => {
        if (!finalResult.length) {
          next();
          return;
        }
        res.status(200).send({
          success: true,
          result: finalResult,
        });
      });
    });
};

const processTechniqueResult = (results) => {
  const promises = [];
  results.map(async (result) => {
    promises.push(
      new Promise(async (resolve, reject) => {
        await tactics
          .findOne({
            _id: result._id,
          })
          .then((tacticResult) => {
            let newObj = Object.assign(JSON.parse(JSON.stringify(result)), {
              title: tacticResult.title,
              desc: tacticResult.desc,
            });
            resolve(newObj);
          });
      })
    );
  });
  return Promise.all(promises);
};

const searchSubTechnique = async (req, res, next) => {
  await subTechniques
    .aggregate([
      {
        $match: {
          title: {
            $regex: `${req.params.searchItem}`,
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
      processSubtechniqueResult(searchResults).then((data) => {
        if (!data.length) {
          res.status(200).send({
            message: "No result",
          });
          return;
        }
        res.status(200).send({
          success: true,
          result: data,
        });
      });
    })
    .catch((err) => {
      console.log("Error executing MongoDB query:", err);
    });
};

const processSubtechniqueResult = (searchResults) => {
  const promises = [];
  searchResults.map(async (searchResult) => {
    promises.push(
      new Promise(async (resolve, reject) => {
        await techniques
          .findOne({
            _id: searchResult._id,
          })
          .then(async (technique) => {
            await tactics
              .findOne({
                _id: technique.parentID,
              })
              .then((tacticResult) => {
                Object.assign(searchResult, {
                  title: technique.title,
                  id: technique.id,
                  parentID: technique.parentID,
                });
                searchResult = {
                  title: tacticResult.title,
                  desc: tacticResult.desc,
                  techniques: [searchResult],
                };
                resolve(searchResult);
              });
          });
        //
      })
    );
  });
  return Promise.all(promises);
};

const searchSubtechniqeDummy = (req, res) => {
  res.status(200).send({
    success: true,
    ...navDummy,
  });
};

module.exports = {
  searchItems,
  searchTechnique,
  searchSubTechnique,
  searchSubtechniqeDummy,
};
