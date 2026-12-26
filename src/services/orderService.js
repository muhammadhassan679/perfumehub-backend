const Address = require('../models/Address');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const Product = require('../models/Product');
const { Order, ALLOWED_STATUS_TRANSITIONS } = require('../models/Order');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { resolveUnitPrice } = require('./cartService');
const { validateCouponForSubtotal } = require('./couponService');

async function computeCheckoutSummary(userId, { addressId, couponCode }) {
  const cart = await Cart.findOne({ userId }).populate('items.productId');
  if (!cart || cart.items.length === 0) {
    throw new AppError('Shopping cart is empty', 400, 'EMPTY_CART');
  }

  let address = null;
  if (addressId) {
    address = await Address.findOne({ _id: addressId, userId });
    if (!address) {
      throw new AppError('Delivery address not found', 404, 'ADDRESS_NOT_FOUND');
    }
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.productId;
    if (!product || product.isArchived) {
      throw new AppError('One or more products in cart are no longer available', 400, 'PRODUCT_UNAVAILABLE');
    }
    if (product.availableStock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400, 'INSUFFICIENT_STOCK');
    }
    const unitPrice = resolveUnitPrice(product, item.sizeMl);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;

    orderItems.push({
      productId: product._id,
      name: product.name,
      brand: product.brand,
      sizeMl: item.sizeMl,
      unitPrice,
      quantity: item.quantity,
      lineTotal,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const { coupon, discount } = await validateCouponForSubtotal(couponCode, subtotal);
  const shippingFee = subtotal >= env.freeShippingThreshold ? 0 : env.shippingFee;
  const total = Number(Math.max(0, subtotal - discount + shippingFee).toFixed(2));

  return {
    items: orderItems,
    address,
    coupon,
    subtotal,
    discount,
    shippingFee,
    total,
  };
}

async function reserveStockForItems(items) {
  const reserved = [];
  try {
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isArchived: false,
          $expr: {
            $gte: [{ $subtract: ['$stockQty', '$reservedQty'] }, item.quantity],
          },
        },
        { $inc: { reservedQty: item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new AppError(`Insufficient stock for ${item.name}`, 409, 'INSUFFICIENT_STOCK');
      }
      reserved.push(item);
    }
  } catch (err) {
    for (const r of reserved) {
      await Product.updateOne(
        { _id: r.productId, reservedQty: { $gte: r.quantity } },
        { $inc: { reservedQty: -r.quantity } }
      );
    }
    throw err;
  }
}

async function releaseOrderStockOnce(order) {
  if (order.stockReleased) return;

  const updatedOrder = await Order.findOneAndUpdate(
    { _id: order._id, stockReleased: false },
    { $set: { stockReleased: true } },
    { new: true }
  );
  if (!updatedOrder) return;

  for (const item of order.items) {
    if (order.status === 'PENDING' || order.status === 'EXPIRED' || order.status === 'CANCELLED') {
      const wasPaid = order.statusHistory.some((e) => e.status === 'PAID');
      if (wasPaid) {
        await Product.updateOne({ _id: item.productId }, { $inc: { stockQty: item.quantity } });
      } else {
        await Product.updateOne(
          { _id: item.productId, reservedQty: { $gte: item.quantity } },
          { $inc: { reservedQty: -item.quantity } }
        );
      }
    }
  }
}

async function placeOrder(userId, { addressId, couponCode, paymentMethod = 'STRIPE' }) {
  const summary = await computeCheckoutSummary(userId, { addressId, couponCode });

  await reserveStockForItems(summary.items);

  let claimedCoupon = null;
  if (summary.coupon) {
    claimedCoupon = await Coupon.findOneAndUpdate(
      {
        _id: summary.coupon._id,
        isActive: true,
        expiryDate: { $gt: new Date() },
        $expr: { $lt: ['$usedCount', '$usageLimit'] },
      },
      { $inc: { usedCount: 1 } },
      { new: true }
    );
    if (!claimedCoupon) {
      for (const item of summary.items) {
        await Product.updateOne(
          { _id: item.productId, reservedQty: { $gte: item.quantity } },
          { $inc: { reservedQty: -item.quantity } }
        );
      }
      throw new AppError('Coupon is no longer available', 409, 'COUPON_UNAVAILABLE');
    }
  }

  const reservationExpiresAt = new Date(Date.now() + env.orderReservationMinutes * 60 * 1000);
  const isCod = paymentMethod === 'COD';

  if (isCod) {
    for (const item of summary.items) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { stockQty: -item.quantity, reservedQty: -item.quantity } }
      );
    }
  }

  const order = await Order.create({
    userId,
    addressSnapshot: {
      addressId: summary.address._id,
      fullName: summary.address.fullName,
      phone: summary.address.phone,
      street: summary.address.street,
      city: summary.address.city,
      postalCode: summary.address.postalCode,
      country: summary.address.country,
      latitude: summary.address.latitude,
      longitude: summary.address.longitude,
    },
    couponId: claimedCoupon ? claimedCoupon._id : null,
    couponCode: claimedCoupon ? claimedCoupon.code : null,
    items: summary.items,
    subtotal: summary.subtotal,
    discount: summary.discount,
    shippingFee: summary.shippingFee,
    total: summary.total,
    paymentMethod,
    paymentStatus: isCod ? 'COD_PENDING' : 'PENDING',
    status: isCod ? 'PROCESSING' : 'PENDING',
    statusHistory: [
      {
        status: isCod ? 'PROCESSING' : 'PENDING',
        actorId: userId,
        note: isCod ? 'Order placed with Cash on Delivery (COD)' : 'Order created',
      },
    ],
    reservationExpiresAt,
  });

  if (isCod) {
    await Cart.findOneAndUpdate({ userId }, { items: [] });
  }

  return order;
}

async function cancelOrderByCustomer(orderId, userId) {
  const order = await Order.findOne({ _id: orderId, userId });
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  if (!['PENDING', 'PAID', 'PROCESSING'].includes(order.status)) {
    throw new AppError(
      `Orders in ${order.status} status cannot be cancelled`,
      400,
      'CANCELLATION_NOT_ALLOWED'
    );
  }

  order.status = 'CANCELLED';
  order.statusHistory.push({
    status: 'CANCELLED',
    actorId: userId,
    note: 'Cancelled by customer',
  });
  await order.save();
  await releaseOrderStockOnce(order);

  return order;
}

async function updateOrderStatusByAdmin(orderId, adminId, { status, note }) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  const allowed = ALLOWED_STATUS_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    throw new AppError(
      `Invalid status transition from ${order.status} to ${status}`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  if (status === 'PAID') {
    throw new AppError('Orders can only become PAID via verified payment', 400, 'PAYMENT_REQUIRED');
  }

  order.status = status;
  order.statusHistory.push({
    status,
    actorId: adminId,
    note: note || `Status updated to ${status}`,
  });
  await order.save();

  if (status === 'CANCELLED' || status === 'EXPIRED') {
    await releaseOrderStockOnce(order);
  }

  return order;
}

module.exports = {
  computeCheckoutSummary,
  placeOrder,
  cancelOrderByCustomer,
  updateOrderStatusByAdmin,
  releaseOrderStockOnce,
};
