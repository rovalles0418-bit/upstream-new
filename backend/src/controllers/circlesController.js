const store = require('../data/store');

function getCircles(req, res, next) {
  try {
    res.json(store.listCirclesForLane());
  } catch (e) {
    next(e);
  }
}

function getCircle(req, res, next) {
  try {
    const payload = store.getCircleForLane(req.params.id);
    if (payload.notFound) {
      res.status(404).json({ error: 'Place not found' });
      return;
    }
    res.json(payload);
  } catch (e) {
    next(e);
  }
}

function postJoin(req, res, next) {
  try {
    const result = store.joinCircle(req.params.id);
    res.json(result);
  } catch (e) {
    next(e);
  }
}

function postSelect(req, res, next) {
  try {
    const result = store.selectCircle(req.params.id);
    res.json(result);
  } catch (e) {
    next(e);
  }
}

function postInvite(req, res, next) {
  try {
    const result = store.inviteCircle(req.params.id);
    res.json(result);
  } catch (e) {
    next(e);
  }
}

module.exports = { getCircles, getCircle, postJoin, postSelect, postInvite };
