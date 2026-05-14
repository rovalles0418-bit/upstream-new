function requireAuth(req, res, next) {
  if (!req.user) {
    const err = new Error('Authentication required');
    err.status = 401;
    return next(err);
  }
  next();
}

module.exports = { requireAuth };
