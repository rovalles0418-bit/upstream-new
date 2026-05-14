const { getTermsPayload } = require('../legal/terms');

function getTerms(req, res, next) {
  try {
    res.json(getTermsPayload());
  } catch (e) {
    next(e);
  }
}

module.exports = { getTerms };
