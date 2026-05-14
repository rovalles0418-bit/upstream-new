const authService = require('../services/authService');

function attachAuth(req, res, next) {
  req.user = null;
  const h = req.headers.authorization;
  if (h && typeof h === 'string' && h.startsWith('Bearer ')) {
    const token = h.slice(7).trim();
    const user = authService.getUserFromToken(token);
    if (user) req.user = user;
  }
  next();
}

module.exports = { attachAuth };
