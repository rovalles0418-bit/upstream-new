const store = require('../data/store');

function getArticles(req, res, next) {
  try {
    const category = req.query.category || 'News';
    const articles = store.listArticles(category);
    res.json({ category, articles });
  } catch (e) {
    next(e);
  }
}

module.exports = { getArticles };
