const store = require('../data/store');

function postShadowRemake(req, res, next) {
  try {
    const data = store.shadowRemakeAndExit();
    res.json(data);
  } catch (e) {
    next(e);
  }
}

module.exports = { postShadowRemake };
