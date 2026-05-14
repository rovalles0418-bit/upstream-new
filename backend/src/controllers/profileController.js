const store = require('../data/store');

const THEME_PRESETS = [
  { id: 'ocean', label: 'Upstream Teal', hint: 'Default deep-water calm.' },
  { id: 'lime', label: 'Neon Kelp', hint: 'High-vis, high-silliness.' },
  { id: 'violet', label: 'Midnight Bloom', hint: 'Soft purple telemetry.' },
  { id: 'coral', label: 'Sunset Buoy', hint: 'Warm edges, cool center.' },
  { id: 'mono', label: 'Stealth Dock', hint: 'Low saturation, high focus.' },
];

const AMBIENT_SUGGESTIONS = [
  'Ripples carry further than shouts.',
  'Your circles remember kindness before metrics.',
  'Small messages make big wakes.',
  'Glow responsibly—someone is admiring your UI.',
  'Upstream is a mood, not a deadline.',
];

function getProfile(req, res, next) {
  try {
    const s = store.getState();
    res.json({
      profile: s.profile,
      flairOptions: s.flairOptions,
      defaultAvatars: s.defaultAvatars,
      themePresets: THEME_PRESETS,
      ambientSuggestions: AMBIENT_SUGGESTIONS,
      moderationLane: s.moderation.lane,
    });
  } catch (e) {
    next(e);
  }
}

function patchProfile(req, res, next) {
  try {
    const allowedTop = ['displayName', 'statusMessage'];
    const body = {};
    for (const k of allowedTop) {
      if (req.body[k] !== undefined) body[k] = req.body[k];
    }
    if (req.body.theme && typeof req.body.theme === 'object') {
      body.theme = req.body.theme;
    }
    if (req.body.streamAlgorithm && typeof req.body.streamAlgorithm === 'object') {
      body.streamAlgorithm = req.body.streamAlgorithm;
    }
    const profile = store.patchProfile(body);
    res.json({ profile });
  } catch (e) {
    next(e);
  }
}

function postFlair(req, res, next) {
  try {
    const profile = store.setFlair(req.body.flair);
    res.json({ profile });
  } catch (e) {
    next(e);
  }
}

function postAvatar(req, res, next) {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      const err = new Error('url required');
      err.status = 400;
      throw err;
    }
    const profile = store.setAvatar(url);
    res.json({ profile });
  } catch (e) {
    next(e);
  }
}

function postFullReset(req, res, next) {
  try {
    const data = store.resetProfileCosmetics();
    res.json(data);
  } catch (e) {
    next(e);
  }
}

module.exports = { getProfile, patchProfile, postFlair, postAvatar, postFullReset };
