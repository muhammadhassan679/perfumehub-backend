const { Order } = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (_req, res) => {
  const [revenueAgg, orderCounts, totalProducts, totalUsers, lowStockProducts, recentOrders] =
    await Promise.all([
      Order.aggregate([
        { $match: { status: { $in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } } },
        { $group: { _id: null, paidRevenue: { $sum: '$total' }, paidOrders: { $sum: 1 } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Product.countDocuments({ isArchived: false }),
      User.countDocuments({ isActive: true }),
      Product.find({ isArchived: false, stockQty: { $lte: 10 } })
        .select('name brand stockQty reservedQty price')
        .sort({ stockQty: 1 })
        .limit(20),
      Order.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

  const paidRevenue = Number((revenueAgg[0]?.paidRevenue || 0).toFixed(2));
  const paidOrders = revenueAgg[0]?.paidOrders || 0;
  const statusBreakdown = orderCounts.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});
  const totalOrders = orderCounts.reduce((sum, item) => sum + item.count, 0);

  res.json({
    success: true,
    data: {
      totalProducts,
      totalUsers,
      totalOrders,
      paidOrders,
      paidRevenue,
      statusBreakdown,
      lowStockProducts,
      recentOrders,
    },
  });
});

module.exports = { getDashboardStats };
