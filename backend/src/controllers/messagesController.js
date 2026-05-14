const store = require('../data/store');

function getPeer(req, res, next) {
  try {
    res.json(store.getPeer(req.params.peerId));
  } catch (e) {
    next(e);
  }
}

function getInbox(req, res, next) {
  try {
    res.json(store.getInboxSummary());
  } catch (e) {
    next(e);
  }
}

function postAccept(req, res, next) {
  try {
    const data = store.acceptFriend(req.params.id);
    res.json(data);
  } catch (e) {
    next(e);
  }
}

function getThread(req, res, next) {
  try {
    res.json(store.getThread(req.params.peerId));
  } catch (e) {
    next(e);
  }
}

function postSend(req, res, next) {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      const err = new Error('text required');
      err.status = 400;
      throw err;
    }
    const result = store.sendMessage(req.params.peerId, text.trim());
    if (result.ok === false) {
      res.status(200).json(result);
      return;
    }
    res.status(200).json({ ok: true, thread: result.thread });
  } catch (e) {
    next(e);
  }
}

module.exports = { getPeer, getInbox, postAccept, getThread, postSend };
