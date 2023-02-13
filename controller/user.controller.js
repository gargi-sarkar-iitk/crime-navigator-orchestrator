const getProfile = (req, res) => {
  res.status(200).send({
    userId: req.userId,
  });
};

module.exports = { getProfile };
