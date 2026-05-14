const store = require('../data/store');

function postArticle(req, res, next) {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      const err = new Error('url required');
      err.status = 400;
      throw err;
    }
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      const err = new Error('invalid url');
      err.status = 400;
      throw err;
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      const err = new Error('invalid url');
      err.status = 400;
      throw err;
    }
    const article = store.addExternalArticle(url.trim());
    res.status(201).json({ article });
  } catch (e) {
    next(e);
  }
}

function patchArchetype(req, res, next) {
  try {
    const profile = store.setArchetype(req.body.archetype);
    res.json({ profile });
  } catch (e) {
    next(e);
  }
}

function getFlow(req, res, next) {
  try {
    const s = store.getState();
    res.json({
      profile: {
        archetype: s.profile.archetype,
        resonanceIntensity: s.profile.resonanceIntensity,
        resonanceMax: s.profile.resonanceMax,
        xpLabel: s.profile.xpLabel,
        avatarUrl: s.profile.avatarUrl,
        theme: s.profile.theme,
      },
      archetypes: ['Bone', 'Phoenix', 'Floral', 'Mist'],
    });
  } catch (e) {
    next(e);
  }
}

module.exports = { postArticle, patchArchetype, getFlow };
