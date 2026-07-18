const jwt = require('jsonwebtoken');

/**
 * Signs a JWT containing only the user id and role — never anything sensitive,
 * since JWT payloads are base64-encoded, not encrypted, and readable by anyone
 * holding the token.
 */
const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

module.exports = generateToken;
