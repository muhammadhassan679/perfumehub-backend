const Coupon = require('../models/Coupon');
const AppError = require('../utils/AppError');

async function validateCouponForSubtotal(code, subtotal) {
  if (!code) return { coupon: null, discount: 0 };

  const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
  if (!coupon || !coupon.isActive) {
    throw new AppError('Invalid or inactive coupon code', 400, 'INVALID_COUPON');
  }
  if (coupon.expiryDate < new Date()) {
    throw new AppError('Coupon has expired', 400, 'COUPON_EXPIRED');
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('Coupon usage limit reached', 400, 'COUPON_LIMIT_REACHED');
  }
  if (subtotal < coupon.minSpend) {
    throw new AppError(
      `Minimum spend of ${coupon.minSpend} required for this coupon`,
      400,
      'COUPON_MIN_SPEND'
    );
  }

  let discount = 0;
  if (coupon.discountType === 'percent') {
    discount = (subtotal * coupon.discountValue) / 100;
  } else {
    discount = coupon.discountValue;
  }
  discount = Number(Math.min(discount, subtotal).toFixed(2));

  return { coupon, discount };
}

module.exports = { validateCouponForSubtotal };
