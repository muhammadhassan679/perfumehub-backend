const { Order } = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (_req, res) => {
  const validSalesStatuses = ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

  const [
    revenueAgg,
    orderCounts,
    totalProducts,
    totalUsers,
    lowStockProducts,
    recentOrders,
    salesByDate,
    topSellingAgg,
    paymentMethodBreakdown,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $in: validSalesStatuses } } },
      { $group: { _id: null, paidRevenue: { $sum: '$total' }, paidOrders: { $sum: 1 } } },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Product.countDocuments({ isArchived: false }),
    User.countDocuments({ isActive: true }),
    Product.find({ isArchived: false, stockQty: { $lte: 10 } })
      .select('name brand stockQty reservedQty price')
      .sort({ stockQty: 1 })
      .limit(20),
    Order.find().populate('userId', 'name email').sort({ createdAt: -1 }).limit(10),
    Order.aggregate([
      { $match: { status: { $in: validSalesStatuses } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
    Order.aggregate([
      { $match: { status: { $in: validSalesStatuses } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          brand: { $first: '$items.brand' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.lineTotal' },
        },
      },
      { $sort: { unitsSold: -1, revenue: -1 } },
      { $limit: 5 },
    ]),
    Order.aggregate([
      { $match: { status: { $in: validSalesStatuses } } },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          revenue: { $sum: '$total' },
        },
      },
    ]),
  ]);

  let topSellingPerfumes = topSellingAgg;
  if (topSellingPerfumes.length === 0) {
    const popular = await Product.find({ isArchived: false })
      .sort({ avgRating: -1, isPopular: -1 })
      .limit(5)
      .select('name brand price avgRating');
    topSellingPerfumes = popular.map((p) => ({
      _id: p._id,
      name: p.name,
      brand: p.brand,
      unitsSold: 0,
      revenue: 0,
      avgRating: p.avgRating,
    }));
  }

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
      salesByDate: salesByDate.map((d) => ({
        date: d._id,
        revenue: Number(d.revenue.toFixed(2)),
        orders: d.orders,
      })),
      topSellingPerfumes,
      paymentMethodBreakdown,
    },
  });
});

module.exports = { getDashboardStats };
