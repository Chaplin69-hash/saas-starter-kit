const rateLimit = require('express-rate-limit');
const { AppError } = require('./error');

/**
 * General API rate limiter
 */
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many requests, please try again later',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

/**
 * Strict rate limiter for auth endpoints (login, register, forgot-password)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many authentication attempts, please try again in 15 minutes',
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
    },
  },
});

/**
 * Password reset rate limiter
 */
const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 reset requests per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Too many password reset attempts, please try again in an hour',
      code: 'RESET_RATE_LIMIT_EXCEEDED',
    },
  },
});

module.exports = { generalLimiter, authLimiter, resetLimiter };
