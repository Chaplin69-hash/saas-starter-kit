const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const subscriptionController = require('../controllers/subscriptionController');

// Public
router.get('/plans', subscriptionController.getPlans);

// Protected
router.use(protect);

router.post(
  '/create',
  validate([
    body('priceId').notEmpty().withMessage('Price ID is required'),
  ]),
  subscriptionController.createSubscription
);

router.get('/current', subscriptionController.getCurrentSubscription);
router.post('/cancel', subscriptionController.cancelSubscription);
router.post('/portal', subscriptionController.createPortalSession);

module.exports = router;
