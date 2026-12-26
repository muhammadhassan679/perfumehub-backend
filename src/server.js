const app = require('./app');
const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { Order } = require('./models/Order');
const { releaseOrderStockOnce } = require('./services/orderService');
const { seedData } = require('./utils/seed');

async function expireStaleOrders() {
  const staleOrders = await Order.find({
    status: 'PENDING',
    reservationExpiresAt: { $lt: new Date() },
  });

  for (const order of staleOrders) {
    order.status = 'EXPIRED';
    order.statusHistory.push({
      status: 'EXPIRED',
      note: 'Reservation expired automatically',
    });
    await order.save();
    await releaseOrderStockOnce(order);
  }
}

async function start() {
  await connectDB();
  console.log('Connected to MongoDB');
  await seedData();

  const expiryInterval = setInterval(() => {
    expireStaleOrders().catch((err) => console.error('Expiry worker error:', err.message));
  }, 60 * 1000);

  const server = app.listen(env.port, () => {
    console.log(`PerfumeHub API listening on port ${env.port}`);
  });

  const shutdown = async () => {
    clearInterval(expiryInterval);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
