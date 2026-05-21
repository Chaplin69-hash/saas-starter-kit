const User = require('../models/User');
const { AppError } = require('../middleware/error');
const { ApiResponse } = require('../utils/apiFeatures');

/**
 * @desc    Get user profile
 * @route   GET /api/v1/users/profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    ApiResponse.success(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subscription: user.subscription,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/v1/users/profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'email'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Check email uniqueness if changing
    if (updates.email && updates.email !== req.user.email) {
      const existing = await User.findOne({ email: updates.email });
      if (existing) {
        return next(new AppError('Email already in use', 409, 'CONFLICT'));
      }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    });

    ApiResponse.success(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subscription: user.subscription,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete user account
 * @route   DELETE /api/v1/users/profile
 */
exports.deleteAccount = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { isActive: false });

    ApiResponse.success(res, { message: 'Account deactivated successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all users (admin)
 * @route   GET /api/v1/users
 */
exports.getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find()
        .select('name email role subscription isActive createdAt')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      User.countDocuments(),
    ]);

    ApiResponse.paginated(res, { users }, { page, limit, total });
  } catch (err) {
    next(err);
  }
};
