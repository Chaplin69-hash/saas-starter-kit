const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('./error');

/**
 * Protect routes — verify JWT token
 */
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('Not authorized — no token provided', 401, 'UNAUTHORIZED'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new AppError('User no longer exists', 401, 'UNAUTHORIZED'));
    }

    if (!user.isActive) {
      return next(new AppError('Account has been deactivated', 401, 'ACCOUNT_DISABLED'));
    }

    req.user = user;
    next();
  } catch (err) {
    return next(new AppError('Not authorized — invalid token', 401, 'UNAUTHORIZED'));
  }
};

/**
 * Restrict to specific roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
    }
    next();
  };
};

/**
 * Require active subscription of minimum plan level
 */
const requirePlan = (minimumPlan) => {
  const planLevels = { free: 0, pro: 1, enterprise: 2 };

  return (req, res, next) => {
    const userPlan = req.user.subscription?.plan || 'free';
    const userLevel = planLevels[userPlan] || 0;
    const requiredLevel = planLevels[minimumPlan] || 0;

    if (userLevel < requiredLevel) {
      return next(
        new AppError(
          `This feature requires the ${minimumPlan} plan or higher`,
          403,
          'UPGRADE_REQUIRED'
        )
      );
    }
    next();
  };
};

module.exports = { protect, authorize, requirePlan };
