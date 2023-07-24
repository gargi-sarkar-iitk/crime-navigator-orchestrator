const db = require("../model/index");
const validationData = db.validationData;
const crimePaths = db.crimepaths;
const subTechniques = db.subTechnique;
const techniques = db.technique;
const tactics = db.tactics;
const Typo = require("typo-js");
const navDummy = require("../model/navigator-data");

const searchItems = async (req, res, next) => {
  await crimePaths
    .find({
      $or: req.body.searchItems.map((keyword) => ({
        title: {
          $regex: keyword,
          $options: "i", // 'i' for case-insensitive search
        },
      })),
    })

    .then((searchResults) => {
      if (!searchResults.length) {
        next();
        return;
      }
      searchResults = searchResults.reverse();

      getCrimepathResults(searchResults).then((result) => {
        getValidationResults(result).then((final) => {
          if (final) {
            req.validationResult = final;
          }
          next();
          return;
        });
      });
      return;
    });
};

const getCrimepathResults = (searchResults) => {
  return new Promise((resolve, reject) => {
    const hashMap = {};
    searchResults.forEach(async (result) => {
      if (hashMap[result.uniqueId]) {
        hashMap[result.uniqueId].push(result);
      } else {
        hashMap[result.uniqueId] = [];
        hashMap[result.uniqueId].push(result);
      }
    });
    resolve(hashMap);
  });
};

const getValidationResults = async (hashMap, path) => {
  return new Promise(async (resolve, reject) => {
    const finalresult = [];
    for (let [key, value] of Object.entries(hashMap)) {
      await validationData.find({ uniqueId: key }).then((data) => {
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

const searchTechnique = (req, res, next) => {
  techniques
    .aggregate([
      {
        $match: {
          // title: {
          //   $regex: req.body.searchItems.join("|"),
          //   $options: "i",
          // },
          $or: req.body.searchItems.map((keyword) => ({
            title: {
              $regex: keyword,
              $options: "i", // 'i' for case-insensitive search
            },
          })),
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
      processTechniqueResult(results).then(async (finalResult) => {
        // if (!finalResult.length) {
        //   return;
        // }
        if (!req.searchResults) {
          req.searchResults = [];
        }
        req.searchResults.push(...finalResult);
        next();
        // compareAgainstValidationData(finalResult, res, next, req);
      });
    });
};

const processTechniqueResult = (results) => {
  const promises = [];
  const mappingIDs = [];
  results.map((result) => {
    result.techniques.forEach((technique) => {
      let stnid = [];
      if (technique.subtechniques) {
        technique.subtechniques.forEach((subs) => {
          stnid.push(subs.id);
        });
      }
      mappingIDs.push({
        tid: technique.id[2] + technique.id[3],
        tnid: technique.id,
        stnid,
      });
    });
  });
  return Promise.all(mappingIDs);
};

const searchSubTechnique = async (req, res, next) => {
  await subTechniques
    .aggregate([
      {
        $match: {
          $or: req.body.searchItems.map((keyword) => ({
            title: {
              $regex: keyword,
              $options: "i", // 'i' for case-insensitive search
            },
          })),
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
        console.log("Search Results:: ", data);
        processTechniqueResult(data).then(async (finalResult) => {
          if (!finalResult.length) {
            next();
            return;
          }
          if (!req.searchResults) {
            req.searchResults = [];
          }
          req.searchResults.push(...finalResult);
          compareAgainstValidationData(req.searchResults, res, next, req);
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

const fuzzySearch = (req, res) => {
  const dictionary = new Typo("en_US");
  const suggestions = dictionary.suggest(req.params.searchItem);

  res.send({
    corrected: suggestions,
  });
};

const compareAgainstValidationData = (searchedIDs, res, next, req) => {
  crimePaths.find({}).then((paths) => {
    generateScores(paths, searchedIDs).then((scores) => {
      scores[0].sort((a, b) => b.score - a.score);
      console.log("Scores: ", scores);
      getMatchedValidationData(scores[0]).then((valData) => {
        req.searchResults.push(valData);
        // next();
        console.log("Final Result: ", req.validationResult);
        const validationData = req.validationResult
          ? [...req.validationResult]
          : [];
        res.status(200).send({
          success: true,
          result: [...validationData, ...valData],
        });
      });
    });
  });
};

const generateScores = (paths, searchedIDs) => {
  const promises = [];
  const scores = [];
  console.log("Search IDs", searchedIDs);
  promises.push(
    new Promise((resolve, reject) => {
      paths.forEach((path) => {
        searchedIDs.forEach((spath) => {
          calcScore(path, spath).then((score) => {
            if (score[0] > 0) {
              const found = scores.find(
                (score) => String(score.id) == String(path._id)
              );

              if (!found) {
                scores.push({ score: score[0], id: path._id });
              }
              // console.log("SCORES: ", score, path._id);
              resolve(scores);
            }
          });
        });
      });
    })
  );
  return Promise.all(promises);
};

const calcScore = (path, spath) => {
  const promises = [];
  score = 0;
  promises.push(
    new Promise((resolve, reject) => {
      path.path.forEach((vpath) => {
        if (spath.tid == vpath.tid) {
          if (spath.tnid == vpath.tnid) {
            score += 1;
            if (spath.stnid && vpath.stnid) {
              spath.stnid.forEach((sStnid) => {
                vpath.stnid.forEach((vStnid) => {
                  if (vStnid == sStnid) {
                    score += 1;
                  }
                });
              });
            }
          }
        }
      });
      resolve(score);
    })
  );
  return Promise.all(promises);
};

const getMatchedValidationData = (scores) => {
  const promises = scores.map(async (score) => {
    const paths = await crimePaths.findOne({ _id: score.id });
    const result = await validationData.findOne({
      uniqueId: paths.uniqueId,
    });
    const newData = {
      title: result.title,
      desc: result.desc,
      path: [paths],
      score: score.score,
    };
    return newData;
  });

  return Promise.all(promises);
};

module.exports = {
  searchItems,
  searchTechnique,
  searchSubTechnique,
  searchSubtechniqeDummy,
  fuzzySearch,
};
