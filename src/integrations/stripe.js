const crypto = require('crypto');
const Stripe = require('stripe');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const stripeClient = env.stripeSecretKey ? new Stripe(env.stripeSecretKey) : null;

async function createPaymentIntent({ amountMinor, currency = 'usd', metadata = {} }) {
  if (stripeClient) {
    const intent = await stripeClient.paymentIntents.create({
      amount: amountMinor,
      currency,
      metadata,
      automatic_payment_methods: { enabled: true },
    });
    return {
      id: intent.id,
      clientSecret: intent.client_secret,
      mode: 'stripe',
    };
  }

  // Deterministic dev/test fallback when STRIPE_SECRET_KEY is not configured
  const mockId = `pi_mock_${crypto.randomBytes(10).toString('hex')}`;
  return {
    id: mockId,
    clientSecret: `${mockId}_secret_${crypto.randomBytes(8).toString('hex')}`,
    mode: 'mock',
  };
}

function verifyWebhookEvent(rawBody, signatureHeader) {
  if (stripeClient && env.stripeWebhookSecret) {
    if (!signatureHeader) {
      throw new AppError('Missing Stripe-Signature header', 400, 'INVALID_SIGNATURE');
    }
    try {
      return stripeClient.webhooks.constructEvent(
        rawBody,
        signatureHeader,
        env.stripeWebhookSecret
      );
    } catch {
      throw new AppError('Invalid Stripe webhook signature', 400, 'INVALID_SIGNATURE');
    }
  }

  // In test/dev mode without webhook secret, parse JSON event payload
  try {
    return typeof rawBody === 'string' || Buffer.isBuffer(rawBody)
      ? JSON.parse(rawBody.toString('utf8'))
      : rawBody;
  } catch {
    throw new AppError('Invalid webhook payload', 400, 'INVALID_PAYLOAD');
  }
}

module.exports = { createPaymentIntent, verifyWebhookEvent };
