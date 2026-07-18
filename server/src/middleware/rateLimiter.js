const rateLimit = require('express-rate-limit');

/**
 * General API limiter — protects the whole API from abuse/scraping.
 */
const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later' },
});

/**
 * Stricter limiter for auth endpoints — mitigates credential-stuffing/brute force.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts, please try again later' },
});

/**
 * AI endpoints are the most expensive (cost + latency), so they get their own,
 * tighter budget independent of the general API limiter.
 */
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'AI request limit reached, please slow down' },
});

module.exports = { apiLimiter, authLimiter, aiLimiter };
