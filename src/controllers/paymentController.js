const paymentService = require('../services/paymentService');
const asyncHandler = require('../utils/asyncHandler');

const createPaymentIntent = asyncHandler(async (req, res) => {
  const result = await paymentService.createPaymentIntentForOrder(req.body.orderId, req.user._id);
  res.status(201).json({ success: true, data: result });
});

const stripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const result = await paymentService.handleStripeWebhook(req.body, signature);
  res.json({ received: true, ...result });
});

const confirmDevPayment = asyncHandler(async (req, res) => {
  const { paymentIntentId } = req.body;
  const result = await paymentService.markPaymentSucceeded(paymentIntentId, `dev_${paymentIntentId}`);
  res.json({ success: true, data: result });
});

module.exports = { createPaymentIntent, stripeWebhook, confirmDevPayment };
