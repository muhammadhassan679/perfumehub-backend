const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

async function seed() {
  await connectDB();

  const [adminHash, customerHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Customer@123', 10),
  ]);

  await User.findOneAndUpdate(
    { email: 'admin@perfumehub.com' },
    {
      name: 'PerfumeHub Admin',
      email: 'admin@perfumehub.com',
      passwordHash: adminHash,
      phone: '+92-300-0000001',
      role: 'admin',
      isActive: true,
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: 'shahzaib@perfumehub.com' },
    {
      name: 'Muhammad Shahzaib Qamar',
      email: 'shahzaib@perfumehub.com',
      passwordHash: customerHash,
      phone: '+92-300-0000002',
      role: 'customer',
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const categoryDocs = await Promise.all(
    [
      { name: 'Men', description: 'Bold, confident, and timeless fragrances for men' },
      { name: 'Women', description: 'Elegant, floral, and captivating scents for women' },
      { name: 'Unisex', description: 'Balanced signature scents crafted for everyone' },
    ].map((cat) =>
      Category.findOneAndUpdate({ name: cat.name }, cat, { upsert: true, new: true })
    )
  );

  const catMap = Object.fromEntries(categoryDocs.map((c) => [c.name, c._id]));

  const sampleProducts = [
    {
      categoryId: catMap.Women,
      name: 'Chanel No. 5',
      brand: 'Chanel',
      fragranceType: 'Floral',
      gender: 'Women',
      description:
        'A timeless classic, symbol of elegance and sophistication with floral and aldehyde notes.',
      notes: {
        top: ['Bergamot', 'Lemon', 'Aldehydes'],
        heart: ['Rose', 'Jasmine', 'Ylang-Ylang'],
        base: ['Sandalwood', 'Vanilla', 'Musk'],
      },
      price: 129.99,
      sizes: [
        { sizeMl: 50, price: 99.99 },
        { sizeMl: 100, price: 129.99 },
        { sizeMl: 150, price: 159.99 },
      ],
      stockQty: 30,
      isFeatured: true,
      isPopular: true,
      images: [{ url: 'https://placehold.co/600x600?text=Chanel+No.+5', isPrimary: true }],
    },
    {
      categoryId: catMap.Men,
      name: 'Dior Sauvage',
      brand: 'Dior',
      fragranceType: 'Fresh',
      gender: 'Men',
      description: 'Radically fresh composition, raw and noble with Calabrian bergamot and ambroxan.',
      notes: {
        top: ['Calabrian Bergamot', 'Pepper'],
        heart: ['Sichuan Pepper', 'Lavender', 'Vetiver'],
        base: ['Ambroxan', 'Cedar', 'Labdanum'],
      },
      price: 99.99,
      sizes: [
        { sizeMl: 50, price: 79.99 },
        { sizeMl: 100, price: 99.99 },
      ],
      stockQty: 45,
      isFeatured: true,
      isPopular: true,
      images: [{ url: 'https://placehold.co/600x600?text=Dior+Sauvage', isPrimary: true }],
    },
    {
      categoryId: catMap.Women,
      name: 'YSL Libre',
      brand: 'Yves Saint Laurent',
      fragranceType: 'Oriental',
      gender: 'Women',
      description: 'Freedom in a bottle: French lavender essence meets Moroccan orange blossom.',
      notes: {
        top: ['Mandarin Orange', 'Lavender', 'Black Currant'],
        heart: ['Jasmine', 'Orange Blossom'],
        base: ['Madagascar Vanilla', 'Cedar', 'Musk'],
      },
      price: 119.99,
      sizes: [
        { sizeMl: 50, price: 95.0 },
        { sizeMl: 100, price: 119.99 },
      ],
      stockQty: 25,
      isFeatured: true,
      isPopular: false,
      images: [{ url: 'https://placehold.co/600x600?text=YSL+Libre', isPrimary: true }],
    },
    {
      categoryId: catMap.Men,
      name: 'Versace Eros',
      brand: 'Versace',
      fragranceType: 'Woody',
      gender: 'Men',
      description: 'Luminous aura with intense, vibrant freshness from mint leaves and Italian lemon.',
      notes: {
        top: ['Mint', 'Green Apple', 'Lemon'],
        heart: ['Tonka Bean', 'Ambroxan', 'Geranium'],
        base: ['Madagascar Vanilla', 'Virginian Cedar', 'Vetiver'],
      },
      price: 89.99,
      sizes: [{ sizeMl: 100, price: 89.99 }],
      stockQty: 8,
      isFeatured: false,
      isPopular: true,
      images: [{ url: 'https://placehold.co/600x600?text=Versace+Eros', isPrimary: true }],
    },
  ];

  for (const prod of sampleProducts) {
    await Product.findOneAndUpdate({ name: prod.name, brand: prod.brand }, prod, {
      upsert: true,
      new: true,
    });
  }

  await Coupon.findOneAndUpdate(
    { code: 'WELCOME10' },
    {
      code: 'WELCOME10',
      discountType: 'percent',
      discountValue: 10,
      minSpend: 50,
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 500,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  console.log('Seed completed successfully.');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
