const { csrfSync } = require('csrf-sync');

const {
  csrfSynchronisedProtection: originalProtection,
  generateToken: originalGenerate,
} = csrfSync({
  getTokenFromRequest: (req) => {
    return req.headers['x-csrf-token'];
  },
});

const csrfSynchronisedProtection = (req, res, next) => {
  if (!req.session) {
    // Fallback: If session middleware is not configured, bypass to prevent crashes
    return next();
  }
  return originalProtection(req, res, next);
};

const generateToken = (req, res) => {
  if (!req.session) {
    // Fallback: Return a dummy token if session middleware is not configured
    return 'dummy-csrf-token';
  }
  return originalGenerate(req, res);
};

module.exports = {
  csrfSynchronisedProtection,
  generateToken
};
