const crypto = require('crypto');
const User = require('../models/User');
const { AppError } = require('../middleware/error');
const { sendEmail, emailTemplates } = require('../config/email');
const { ApiResponse } = require('../utils/apiFeatures');

// Helper: generate tokens and send response
const sendTokenResponse = async (user, statusCode, res) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  return res.status(statusCode).json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        subscription: user.subscription,
      },
      token: accessToken,
      refreshToken,
    },
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/v1/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('Email already registered', 409, 'CONFLICT'));
    }

    // Create user
    const user = await User.create({ name, email, password });

    // Send welcome email (non-blocking)
    try {
      const template = emailTemplates.welcome(name);
      await sendEmail({ to: email, ...template });
    } catch (emailErr) {
      // Log but don't block registration
      console.error('Failed to send welcome email:', emailErr.message);
    }

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new AppError('Invalid credentials', 401, 'UNAUTHORIZED'));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid credentials', 401, 'UNAUTHORIZED'));
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Logout user (client-side token removal)
 * @route   POST /api/v1/auth/logout
 */
exports.logout = async (req, res) => {
  res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
};

/**
 * @desc    Refresh access token
 * @route   POST /api/v1/auth/refresh
 */
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return next(new AppError('Refresh token required', 400));
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new AppError('Invalid refresh token', 401, 'UNAUTHORIZED'));
    }

    const newAccessToken = user.generateAccessToken();
    const newRefreshToken = user.generateRefreshToken();

    res.status(200).json({
      success: true,
      data: {
        token: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (err) {
    next(new AppError('Invalid refresh token', 401, 'UNAUTHORIZED'));
  }
};

/**
 * @desc    Forgot password — send reset email
 * @route   POST /api/v1/auth/forgot-password
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal whether email exists
      return res.status(200).json({
        success: true,
        data: { message: 'If that email exists, a reset link has been sent' },
      });
    }

    const resetToken = user.generateResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    try {
      const template = emailTemplates.resetPassword(user.name, resetUrl);
      await sendEmail({ to: user.email, ...template });
    } catch (emailErr) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return next(new AppError('Failed to send reset email', 500));
    }

    res.status(200).json({
      success: true,
      data: { message: 'If that email exists, a reset link has been sent' },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Reset password
 * @route   PUT /api/v1/auth/reset-password/:token
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return next(new AppError('Invalid or expired reset token', 400, 'INVALID_TOKEN'));
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/v1/auth/me
 */
exports.getMe = async (req, res) => {
  ApiResponse.success(res, {
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isEmailVerified: req.user.isEmailVerified,
      subscription: req.user.subscription,
      createdAt: req.user.createdAt,
    },
  });
};

/**
 * @desc    Update password
 * @route   PUT /api/v1/auth/update-password
 */
exports.updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.comparePassword(req.body.currentPassword))) {
      return next(new AppError('Current password is incorrect', 401, 'UNAUTHORIZED'));
    }

    user.password = req.body.newPassword;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};
