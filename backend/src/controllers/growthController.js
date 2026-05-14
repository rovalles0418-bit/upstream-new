const store = require('../data/store');

function getGrowth(req, res, next) {
  try {
    res.json(store.getGrowthForLane());
  } catch (e) {
    next(e);
  }
}

function postCompleteNode(req, res, next) {
  try {
    store.completeGrowthNode(req.params.id);
    res.json(store.getGrowthForLane());
  } catch (e) {
    next(e);
  }
}

module.exports = { getGrowth, postCompleteNode };
