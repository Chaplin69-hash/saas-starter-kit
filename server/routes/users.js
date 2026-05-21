const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const userController = require('../controllers/userController');

// All routes require auth
router.use(protect);

// Profile routes
router.get('/profile', userController.getProfile);
router.put(
  '/profile',
  validate([
    body('name').optional().trim().isLength({ max: 50 }),
    body('email').optional().isEmail().normalizeEmail(),
  ]),
  userController.updateProfile
);
router.delete('/profile', userController.deleteAccount);

// Admin routes
router.get('/', authorize('admin'), userController.getUsers);

module.exports = router;
