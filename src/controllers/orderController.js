const { Order } = require('../models/Order');
const orderService = require('../services/orderService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const checkoutSummary = asyncHandler(async (req, res) => {
  const summary = await orderService.computeCheckoutSummary(req.user._id, req.body);
  res.json({
    success: true,
    data: {
      items: summary.items,
      address: summary.address,
      couponCode: summary.coupon ? summary.coupon.code : null,
      subtotal: summary.subtotal,
      discount: summary.discount,
      shippingFee: summary.shippingFee,
      total: summary.total,
    },
  });
});

const placeOrder = asyncHandler(async (req, res) => {
  const order = await orderService.placeOrder(req.user._id, req.body);
  res.status(201).json({ success: true, data: order });
});

const listMyOrders = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

const getOrderDetails = asyncHandler(async (req, res) => {
  const query =
    req.user.role === 'admin'
      ? { _id: req.params.id }
      : { _id: req.params.id, userId: req.user._id };
  const order = await Order.findOne(query);
  if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  res.json({ success: true, data: order });
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrderByCustomer(req.params.id, req.user._id);
  res.json({ success: true, data: order });
});

const listAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const orders = await Order.find(filter)
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatusByAdmin(
    req.params.id,
    req.user._id,
    req.body
  );
  res.json({ success: true, data: order });
});

module.exports = {
  checkoutSummary,
  placeOrder,
  listMyOrders,
  getOrderDetails,
  cancelMyOrder,
  listAllOrders,
  updateOrderStatus,
};
