const { Order } = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const stripeIntegration = require('../integrations/stripe');
const AppError = require('../utils/AppError');

async function createPaymentIntentForOrder(orderId, userId) {
  const order = await Order.findOne({ _id: orderId, userId });
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  if (order.status !== 'PENDING') {
    throw new AppError(`Cannot pay for order in ${order.status} status`, 400, 'ORDER_NOT_PAYABLE');
  }
  if (order.reservationExpiresAt < new Date()) {
    throw new AppError('Order reservation has expired', 400, 'ORDER_EXPIRED');
  }

  const amountMinor = Math.round(order.total * 100);
  const intent = await stripeIntegration.createPaymentIntent({
    amountMinor,
    currency: order.currency || 'usd',
    metadata: {
      orderId: order._id.toString(),
      userId: userId.toString(),
    },
  });

  const payment = await Payment.create({
    orderId: order._id,
    userId,
    stripePaymentIntentId: intent.id,
    amount: order.total,
    currency: order.currency || 'usd',
    status: 'PENDING',
  });

  return {
    paymentId: payment._id,
    paymentIntentId: intent.id,
    clientSecret: intent.clientSecret,
    amount: order.total,
    currency: order.currency || 'usd',
    mode: intent.mode,
  };
}

async function markPaymentSucceeded(paymentIntentId, eventId = null) {
  const payment = await Payment.findOne({ stripePaymentIntentId: paymentIntentId });
  if (!payment) {
    throw new AppError('Payment record not found', 404, 'PAYMENT_NOT_FOUND');
  }

  // Idempotency check: duplicate webhook/confirmation event is harmless (NFR05)
  if (eventId && payment.processedEventIds.includes(eventId)) {
    const order = await Order.findById(payment.orderId);
    return { alreadyProcessed: true, payment, order };
  }
  if (payment.status === 'SUCCEEDED') {
    if (eventId) {
      await Payment.updateOne(
        { _id: payment._id },
        { $addToSet: { processedEventIds: eventId } }
      );
    }
    const order = await Order.findById(payment.orderId);
    return { alreadyProcessed: true, payment, order };
  }

  payment.status = 'SUCCEEDED';
  payment.paidAt = new Date();
  if (eventId) payment.processedEventIds.push(eventId);
  await payment.save();

  const order = await Order.findById(payment.orderId);
  if (order && order.status === 'PENDING') {
    // Commit reserved stock into deducted stockQty
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.productId },
        {
          $inc: {
            stockQty: -item.quantity,
            reservedQty: -item.quantity,
          },
        }
      );
    }

    order.status = 'PAID';
    order.statusHistory.push({
      status: 'PAID',
      actorId: order.userId,
      note: 'Payment verified via Stripe',
    });
    await order.save();

    // Clear user's cart after confirmed payment
    await Cart.findOneAndUpdate({ userId: order.userId }, { items: [] });
  }

  return { alreadyProcessed: false, payment, order };
}

async function handleStripeWebhook(rawBody, signatureHeader) {
  const event = stripeIntegration.verifyWebhookEvent(rawBody, signatureHeader);
  if (!event || !event.type) {
    throw new AppError('Malformed webhook event', 400, 'INVALID_WEBHOOK');
  }

  if (event.type === 'payment_intent.succeeded') {
    const intentId = event.data?.object?.id;
    if (!intentId) {
      throw new AppError('Missing payment intent id in event', 400, 'INVALID_WEBHOOK');
    }
    return markPaymentSucceeded(intentId, event.id || null);
  }

  if (event.type === 'payment_intent.payment_failed') {
    const intentId = event.data?.object?.id;
    if (intentId) {
      await Payment.findOneAndUpdate(
        { stripePaymentIntentId: intentId, status: 'PENDING' },
        { $set: { status: 'FAILED' } }
      );
    }
  }

  return { ignored: true, type: event.type };
}

module.exports = {
  createPaymentIntentForOrder,
  markPaymentSucceeded,
  handleStripeWebhook,
};
