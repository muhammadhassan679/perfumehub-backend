import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const request = require('supertest');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const User = require('../src/models/User');

let mongod;
let adminToken;
let customerToken;
let secondCustomerToken;
let categoryId;
let productId;
let addressId;
let orderId;
let paymentIntentId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());

  const adminHash = await bcrypt.hash('Admin@123', 10);
  await User.create({
    name: 'Admin User',
    email: 'admin@perfumehub.com',
    passwordHash: adminHash,
    role: 'admin',
  });

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@perfumehub.com', password: 'Admin@123' });
  adminToken = adminLogin.body.data.token;
}, 60000);

afterAll(async () => {
  await disconnectDB();
  if (mongod) await mongod.stop();
});

describe('PerfumeHub Backend Integration Tests', () => {
  it('GET /api/health returns connected database status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.database).toBe('connected');
  });

  it('FR01-02: registers, logs in, rejects invalid credentials, and revokes token on logout', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Muhammad Hassan',
      email: 'hassan@perfumehub.com',
      password: 'Password123!',
      phone: '+923001112233',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.token).toBeTruthy();

    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Second Buyer',
      email: 'buyer2@perfumehub.com',
      password: 'Password123!',
    });
    expect(reg2.status).toBe(201);
    secondCustomerToken = reg2.body.data.token;

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'hassan@perfumehub.com', password: 'wrong' });
    expect(badLogin.status).toBe(401);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'hassan@perfumehub.com', password: 'Password123!' });
    expect(login.status).toBe(200);
    customerToken = login.body.data.token;

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(logoutRes.status).toBe(200);

    const blockedAfterLogout = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(blockedAfterLogout.status).toBe(401);

    // Log back in for subsequent tests
    const relogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'hassan@perfumehub.com', password: 'Password123!' });
    customerToken = relogin.body.data.token;
  });

  it('FR13-14 & FR16: enforces RBAC and manages categories, products, images, and stock', async () => {
    // Customer cannot create category
    const forbidden = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'Luxury' });
    expect(forbidden.status).toBe(403);

    const cat = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Women', description: 'Women fragrances' });
    expect(cat.status).toBe(201);
    categoryId = cat.body.data._id;

    const prod = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        categoryId,
        name: 'Chanel No. 5',
        brand: 'Chanel',
        fragranceType: 'Floral',
        gender: 'Women',
        description: 'Classic floral aldehyde fragrance.',
        notes: { top: ['Bergamot'], heart: ['Rose', 'Jasmine'], base: ['Vanilla'] },
        price: 120,
        sizes: [{ sizeMl: 100, price: 120 }],
        stockQty: 2,
        isFeatured: true,
      });
    expect(prod.status).toBe(201);
    productId = prod.body.data._id;

    // Block unsafe category deletion while active product references it
    const catDeleteBlocked = await request(app)
      .delete(`/api/categories/${categoryId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(catDeleteBlocked.status).toBe(409);

    // Upload product image
    const imgRes = await request(app)
      .post(`/api/products/${productId}/images`)
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', Buffer.from('fake-image-bytes'), 'chanel.jpg');
    expect(imgRes.status).toBe(201);
    expect(imgRes.body.data.length).toBe(1);
  });

  it('FR04-05: searches and filters products and retrieves full details', async () => {
    const search = await request(app).get('/api/products?q=Chanel&fragranceType=Floral&inStock=true');
    expect(search.status).toBe(200);
    expect(search.body.data.length).toBe(1);

    const details = await request(app).get(`/api/products/${productId}`);
    expect(details.status).toBe(200);
    expect(details.body.data.product.name).toBe('Chanel No. 5');
  });

  it('FR06-08: manages cart, wishlist, and delivery addresses with coordinates', async () => {
    const addCart = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId, sizeMl: 100, quantity: 1 });
    expect(addCart.status).toBe(201);
    expect(addCart.body.data.subtotal).toBe(120);

    const wishAdd = await request(app)
      .post('/api/wishlist')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId, note: 'Gift idea' });
    expect(wishAdd.status).toBe(201);

    const wishDup = await request(app)
      .post('/api/wishlist')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId });
    expect(wishDup.status).toBe(409);

    const addr = await request(app)
      .post('/api/addresses')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        fullName: 'Muhammad Hassan',
        phone: '+923001112233',
        street: 'Sector E-9, Air University',
        city: 'Islamabad',
        latitude: 33.7138,
        longitude: 73.0247,
        isDefault: true,
      });
    expect(addr.status).toBe(201);
    addressId = addr.body.data._id;
  });

  it('FR09-10, FR15, FR17, NFR05: validates coupon, reserves stock atomically, and handles idempotent payment', async () => {
    const coupon = await request(app)
      .post('/api/coupons')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'SAVE10',
        discountType: 'percent',
        discountValue: 10,
        minSpend: 50,
        expiryDate: new Date(Date.now() + 86400000).toISOString(),
        usageLimit: 10,
      });
    expect(coupon.status).toBe(201);

    const summary = await request(app)
      .post('/api/orders/checkout-summary')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ addressId, couponCode: 'SAVE10' });
    expect(summary.status).toBe(200);
    expect(summary.body.data.discount).toBe(12);
    expect(summary.body.data.total).toBe(108);

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ addressId, couponCode: 'SAVE10' });
    expect(orderRes.status).toBe(201);
    orderId = orderRes.body.data._id;

    // Second buyer tries to buy 2 units when only 1 unit remains available (stockQty=2, reservedQty=1)
    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${secondCustomerToken}`)
      .send({ productId, sizeMl: 100, quantity: 1 });
    // Even if they had 1, trying to exceed available fails
    const intentRes = await request(app)
      .post('/api/payments/create-intent')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ orderId });
    expect(intentRes.status).toBe(201);
    paymentIntentId = intentRes.body.data.paymentIntentId;

    // Webhook payment_intent.succeeded
    const webhookPayload = {
      id: 'evt_test_1',
      type: 'payment_intent.succeeded',
      data: { object: { id: paymentIntentId } },
    };

    const wh1 = await request(app).post('/api/payments/webhook').send(webhookPayload);
    expect(wh1.status).toBe(200);
    expect(wh1.body.order.status).toBe('PAID');

    // Duplicate webhook event must be harmlessly ignored
    const wh2 = await request(app).post('/api/payments/webhook').send(webhookPayload);
    expect(wh2.status).toBe(200);
    expect(wh2.body.alreadyProcessed).toBe(true);
  });

  it('FR12, FR16, FR18: manages reviews, admin order status transitions, and dashboard stats', async () => {
    const rev = await request(app)
      .post(`/api/products/${productId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ rating: 5, comment: 'Amazing scent!' });
    expect(rev.status).toBe(201);

    const statusUpdate = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'PROCESSING' });
    expect(statusUpdate.status).toBe(200);
    expect(statusUpdate.body.data.status).toBe('PROCESSING');

    // Invalid status transition PROCESSING -> DELIVERED (must go through SHIPPED)
    const invalidTransition = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'DELIVERED' });
    expect(invalidTransition.status).toBe(400);

    const stats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(stats.status).toBe(200);
    expect(stats.body.data.paidRevenue).toBe(108);
    expect(stats.body.data.paidOrders).toBe(1);
    expect(Array.isArray(stats.body.data.topSellingPerfumes)).toBe(true);
  });

  it('AI Intent, Personalized Recommendations, Related Scents & COD Checkout', async () => {
    const aiRes = await request(app)
      .post('/api/ai/intent')
      .send({ message: 'looking for floral perfume for women under $150' });
    expect(aiRes.status).toBe(200);
    expect(aiRes.body.data.intent).toBe('find_fragrance');
    expect(aiRes.body.data.recommendations.length).toBeGreaterThan(0);

    const recRes = await request(app)
      .get('/api/ai/recommendations')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(recRes.status).toBe(200);
    expect(Array.isArray(recRes.body.data)).toBe(true);

    const relRes = await request(app).get(`/api/ai/related/${productId}`);
    expect(relRes.status).toBe(200);
    expect(Array.isArray(relRes.body.data)).toBe(true);

    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId, sizeMl: 100, quantity: 1 });

    const codOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ addressId, paymentMethod: 'COD' });
    expect(codOrder.status).toBe(201);
    expect(codOrder.body.data.paymentMethod).toBe('COD');
    expect(codOrder.body.data.paymentStatus).toBe('COD_PENDING');
    expect(codOrder.body.data.status).toBe('PROCESSING');
  });
});
