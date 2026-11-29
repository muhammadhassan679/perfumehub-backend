const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { paymentIntentSchema } = require('../validators/schemas');

const router = express.Router();

router.post('/webhook', paymentController.stripeWebhook);

router.post(
  '/create-intent',
  protect,
  validate(paymentIntentSchema),
  paymentController.createPaymentIntent
);

router.post('/confirm-dev', protect, paymentController.confirmDevPayment);

module.exports = router;
