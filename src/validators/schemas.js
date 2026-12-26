const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(6).max(128),
  phone: z.string().trim().max(30).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().max(30).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  role: z.enum(['customer', 'admin']).optional(),
  isActive: z.boolean().optional(),
});

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional().default(''),
  imageUrl: z.string().trim().url().or(z.literal('')).optional().default(''),
});

const productSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(2).max(150),
  brand: z.string().trim().min(1).max(100),
  fragranceType: z.enum(['Floral', 'Woody', 'Oriental', 'Fresh', 'Citrus', 'Aromatic', 'Other']),
  gender: z.enum(['Men', 'Women', 'Unisex']).optional().default('Unisex'),
  description: z.string().trim().min(5),
  notes: z
    .object({
      top: z.array(z.string().trim()).optional().default([]),
      heart: z.array(z.string().trim()).optional().default([]),
      base: z.array(z.string().trim()).optional().default([]),
    })
    .optional()
    .default({ top: [], heart: [], base: [] }),
  price: z.number().nonnegative(),
  sizes: z
    .array(z.object({ sizeMl: z.number().int().positive(), price: z.number().nonnegative() }))
    .min(1)
    .optional(),
  stockQty: z.number().int().nonnegative(),
  isFeatured: z.boolean().optional().default(false),
  isPopular: z.boolean().optional().default(false),
});

const productUpdateSchema = productSchema.partial();

const stockUpdateSchema = z.object({
  stockQty: z.number().int().nonnegative(),
});

const cartAddSchema = z.object({
  productId: z.string().min(1),
  sizeMl: z.number().int().positive().optional().default(100),
  quantity: z.number().int().positive(),
});

const cartUpdateSchema = z.object({
  quantity: z.number().int().positive(),
});

const wishlistAddSchema = z.object({
  productId: z.string().min(1),
  note: z.string().trim().max(300).optional().default(''),
});

const wishlistUpdateSchema = z.object({
  note: z.string().trim().max(300),
});

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(5).max(30),
  street: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().max(20).optional().default(''),
  country: z.string().trim().max(80).optional().default('Pakistan'),
  latitude: z.number().min(-90).max(90).nullable().optional().default(null),
  longitude: z.number().min(-180).max(180).nullable().optional().default(null),
  isDefault: z.boolean().optional().default(false),
});

const addressUpdateSchema = addressSchema.partial();

const couponSchema = z.object({
  code: z.string().trim().min(2).max(40).toUpperCase(),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.number().positive(),
  minSpend: z.number().nonnegative().optional().default(0),
  expiryDate: z.coerce.date(),
  usageLimit: z.number().int().positive().optional().default(100),
  isActive: z.boolean().optional().default(true),
});

const couponUpdateSchema = couponSchema.partial();

const couponValidateSchema = z.object({
  code: z.string().trim().min(1),
  subtotal: z.number().nonnegative(),
});

const checkoutSummarySchema = z.object({
  addressId: z.string().min(1).optional(),
  couponCode: z.string().trim().optional(),
});

const placeOrderSchema = z.object({
  addressId: z.string().min(1),
  couponCode: z.string().trim().optional(),
  paymentMethod: z.enum(['STRIPE', 'COD']).optional().default('STRIPE'),
});

const orderStatusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'EXPIRED']),
  note: z.string().trim().max(300).optional().default(''),
});

const paymentIntentSchema = z.object({
  orderId: z.string().min(1),
});

const reviewCreateSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().default(''),
});

const reviewUpdateSchema = reviewCreateSchema.partial().refine((d) => Object.keys(d).length > 0, {
  message: 'Provide rating or comment to update',
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  adminUpdateUserSchema,
  categorySchema,
  productSchema,
  productUpdateSchema,
  stockUpdateSchema,
  cartAddSchema,
  cartUpdateSchema,
  wishlistAddSchema,
  wishlistUpdateSchema,
  addressSchema,
  addressUpdateSchema,
  couponSchema,
  couponUpdateSchema,
  couponValidateSchema,
  checkoutSummarySchema,
  placeOrderSchema,
  orderStatusUpdateSchema,
  paymentIntentSchema,
  reviewCreateSchema,
  reviewUpdateSchema,
};
