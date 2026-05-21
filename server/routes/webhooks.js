const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

// Stripe webhook — body is raw, handled in index.js
router.post('/stripe', webhookController.handleWebhook);

module.exports = router;
