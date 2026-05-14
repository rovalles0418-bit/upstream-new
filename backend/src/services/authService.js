const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { TERMS_VERSION } = require('../legal/terms');

const JWT_SECRET = process.env.JWT_SECRET || 'upstream-dev-jwt-change-me';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '14d';

/** @type {Map<string, import('crypto').UUID>} */
const emailToId = new Map();
/** @type {Map<string, object>} */
const usersById = new Map();

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function publicUser(u) {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    onboardingComplete: u.onboardingComplete,
    oauthProvider: u.oauthProvider || null,
    tosAcceptedVersion: u.tosAcceptedVersion || null,
  };
}

function getUserById(id) {
  return usersById.get(id) || null;
}

function getUserFromToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const sub = payload.sub;
    if (!sub) return null;
    const u = usersById.get(sub);
    if (!u) return null;
    return publicUser(u);
  } catch {
    return null;
  }
}

function signToken(userId) {
  return jwt.sign({ sub: userId, v: 1 }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

function registerWithPassword({ email, password, displayName }) {
  const em = normalizeEmail(email);
  if (!em.includes('@')) {
    const err = new Error('Valid email required');
    err.status = 400;
    throw err;
  }
  if (!password || String(password).length < 8) {
    const err = new Error('Password must be at least 8 characters');
    err.status = 400;
    throw err;
  }
  const name = String(displayName || '').trim().slice(0, 48) || em.split('@')[0];
  if (emailToId.has(em)) {
    const err = new Error('An account with this email already exists');
    err.status = 409;
    throw err;
  }
  const id = crypto.randomUUID();
  const passwordHash = bcrypt.hashSync(String(password), 10);
  const user = {
    id,
    email: em,
    passwordHash,
    displayName: name,
    oauthProvider: null,
    onboardingComplete: false,
    tosAcceptedVersion: null,
    tosAcceptedAt: null,
    createdAt: new Date().toISOString(),
  };
  usersById.set(id, user);
  emailToId.set(em, id);
  return { token: signToken(id), user: publicUser(user) };
}

function signInWithPassword({ email, password }) {
  const em = normalizeEmail(email);
  const id = emailToId.get(em);
  if (!id) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }
  const u = usersById.get(id);
  if (!u || !u.passwordHash) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }
  if (!bcrypt.compareSync(String(password), u.passwordHash)) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }
  return { token: signToken(u.id), user: publicUser(u) };
}

const SIM_EMAIL = {
  google: 'sim.google@upstream.local',
  apple: 'sim.apple@upstream.local',
  microsoft: 'sim.microsoft@upstream.local',
  github: 'sim.github@upstream.local',
};

function oauthSimulate(provider) {
  const p = String(provider || '').toLowerCase();
  if (!['google', 'apple', 'microsoft', 'github'].includes(p)) {
    const err = new Error('Unsupported provider');
    err.status = 400;
    throw err;
  }
  const em = SIM_EMAIL[p];
  let id = emailToId.get(em);
  if (!id) {
    id = crypto.randomUUID();
    const user = {
      id,
      email: em,
      passwordHash: null,
      displayName: `${p[0].toUpperCase()}${p.slice(1)} preview`,
      oauthProvider: p,
      onboardingComplete: false,
      tosAcceptedVersion: null,
      tosAcceptedAt: null,
      createdAt: new Date().toISOString(),
    };
    usersById.set(id, user);
    emailToId.set(em, id);
  }
  const u = usersById.get(id);
  return { token: signToken(u.id), user: publicUser(u) };
}

function completeOnboarding(userId, { termsVersion, displayName }) {
  if (termsVersion !== TERMS_VERSION) {
    const err = new Error('You must accept the current Terms of Service version');
    err.status = 400;
    throw err;
  }
  const u = usersById.get(userId);
  if (!u) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  const name = displayName != null ? String(displayName).trim().slice(0, 48) : u.displayName;
  if (name.length < 2) {
    const err = new Error('Display name must be at least 2 characters');
    err.status = 400;
    throw err;
  }
  u.displayName = name;
  u.onboardingComplete = true;
  u.tosAcceptedVersion = TERMS_VERSION;
  u.tosAcceptedAt = new Date().toISOString();
  return publicUser(u);
}

module.exports = {
  getUserById,
  getUserFromToken,
  signToken,
  registerWithPassword,
  signInWithPassword,
  oauthSimulate,
  completeOnboarding,
  publicUser,
};
