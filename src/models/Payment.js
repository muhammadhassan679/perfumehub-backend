const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stripePaymentIntentId: { type: String, required: true, unique: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'usd' },
    method: { type: String, default: 'card' },
    status: {
      type: String,
      enum: ['PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
    },
    paidAt: { type: Date, default: null },
    processedEventIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Enforce at most one SUCCEEDED payment per order
paymentSchema.index(
  { orderId: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: 'SUCCEEDED' } }
);

module.exports = mongoose.model('Payment', paymentSchema);
