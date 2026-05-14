const authService = require('../services/authService');
const store = require('../data/store');
const { TERMS_VERSION } = require('../legal/terms');

function postSignup(req, res, next) {
  try {
    const { email, password, displayName } = req.body || {};
    const { token, user } = authService.registerWithPassword({ email, password, displayName });
    try {
      store.patchProfile({ displayName: user.displayName });
    } catch {
      /* cosmetic store optional */
    }
    res.status(201).json({ token, user });
  } catch (e) {
    next(e);
  }
}

function postSignin(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const { token, user } = authService.signInWithPassword({ email, password });
    res.json({ token, user });
  } catch (e) {
    next(e);
  }
}

function postOAuthSimulate(req, res, next) {
  try {
    const { provider } = req.body || {};
    const { token, user } = authService.oauthSimulate(provider);
    res.json({ token, user, note: 'Simulated OAuth for preview builds. Configure real OpenID Connect in production.' });
  } catch (e) {
    next(e);
  }
}

function getMe(req, res, next) {
  try {
    res.json({ user: req.user });
  } catch (e) {
    next(e);
  }
}

function postOnboarding(req, res, next) {
  try {
    const { acceptedTos, termsVersion, displayName } = req.body || {};
    if (!acceptedTos) {
      const err = new Error('You must accept the Terms of Service to continue');
      err.status = 400;
      throw err;
    }
    const user = authService.completeOnboarding(req.user.id, { termsVersion, displayName });
    try {
      store.patchProfile({ displayName: user.displayName });
    } catch {
      /* ignore */
    }
    res.json({ user });
  } catch (e) {
    next(e);
  }
}

function getProviders(req, res, next) {
  try {
    res.json({
      google: {
        mode: process.env.GOOGLE_CLIENT_ID ? 'oidc_ready' : 'simulate_only',
        hint: 'Set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET and a redirect URI to enable real Google sign-in.',
      },
      apple: {
        mode: process.env.APPLE_CLIENT_ID ? 'oidc_ready' : 'simulate_only',
        hint: 'Set APPLE_CLIENT_ID and Apple private key for Sign in with Apple.',
      },
      microsoft: {
        mode: process.env.MICROSOFT_CLIENT_ID ? 'oidc_ready' : 'simulate_only',
        hint: 'Set MICROSOFT_CLIENT_ID for Azure AD personal/work accounts.',
      },
      github: {
        mode: process.env.GITHUB_CLIENT_ID ? 'oauth_ready' : 'simulate_only',
        hint: 'Set GITHUB_CLIENT_ID for GitHub OAuth.',
      },
      simulate: true,
      termsVersion: TERMS_VERSION,
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  postSignup,
  postSignin,
  postOAuthSimulate,
  getMe,
  postOnboarding,
  getProviders,
};
