const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { paymentIntentSchema } = require('../validators/schemas');

const router = express.Router();

// Stripe webhook uses raw body (configured in app.js)
router.post('/webhook', paymentController.stripeWebhook);

router.post(
  '/create-intent',
  protect,
  validate(paymentIntentSchema),
  paymentController.createPaymentIntent
);

// Development helper endpoint for testing without Stripe CLI
router.post('/confirm-dev', protect, paymentController.confirmDevPayment);

module.exports = router;
