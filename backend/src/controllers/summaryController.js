const store = require('../data/store');

function getSummary(req, res, next) {
  try {
    res.json(store.getSummary());
  } catch (e) {
    next(e);
  }
}

function postDismissToast(req, res, next) {
  try {
    res.json(store.dismissToast());
  } catch (e) {
    next(e);
  }
}

function postClearSettingsBadge(req, res, next) {
  try {
    res.json(store.clearSettingsBadge());
  } catch (e) {
    next(e);
  }
}

module.exports = { getSummary, postDismissToast, postClearSettingsBadge };
