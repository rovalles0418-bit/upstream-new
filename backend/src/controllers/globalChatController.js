const store = require('../data/store');

function getMessages(req, res, next) {
  try {
    res.json(store.listGlobalChat());
  } catch (e) {
    next(e);
  }
}

function postMessage(req, res, next) {
  try {
    const text = req.body?.text;
    const result = store.appendGlobalChat({
      userId: req.user.id,
      displayName: req.user.displayName,
      text,
    });
    if (!result.ok) {
      res.status(result.status || 400).json(result.body);
      return;
    }
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
}

module.exports = { getMessages, postMessage };
