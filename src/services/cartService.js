const Cart = require('../models/Cart');
const Product = require('../models/Product');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function resolveUnitPrice(product, sizeMl) {
  if (Array.isArray(product.sizes) && product.sizes.length > 0) {
    const matched = product.sizes.find((s) => s.sizeMl === sizeMl);
    if (matched) return matched.price;
  }
  return product.price;
}

async function getHydratedCart(userId) {
  const cart = await Cart.findOne({ userId }).populate('items.productId');
  if (!cart) {
    return {
      userId,
      items: [],
      subtotal: 0,
      shippingFee: 0,
      total: 0,
    };
  }

  const items = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.productId;
    if (!product || product.isArchived) continue;
    const unitPrice = resolveUnitPrice(product, item.sizeMl);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    items.push({
      itemId: item._id,
      productId: product._id,
      name: product.name,
      brand: product.brand,
      sizeMl: item.sizeMl,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      availableStock: product.availableStock,
      imageUrl: product.images?.find((img) => img.isPrimary)?.url || product.images?.[0]?.url || '',
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const shippingFee =
    items.length === 0 || subtotal >= env.freeShippingThreshold ? 0 : env.shippingFee;
  const total = Number((subtotal + shippingFee).toFixed(2));

  return { userId, items, subtotal, shippingFee, total };
}

async function addItem(userId, { productId, sizeMl = 100, quantity }) {
  const product = await Product.findById(productId);
  if (!product || product.isArchived) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }
  if (product.availableStock < quantity) {
    throw new AppError('Insufficient product stock', 400, 'INSUFFICIENT_STOCK');
  }

  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = new Cart({ userId, items: [] });
  }

  const existing = cart.items.find(
    (i) => i.productId.toString() === productId && i.sizeMl === sizeMl
  );

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (product.availableStock < newQty) {
      throw new AppError('Requested quantity exceeds available stock', 400, 'INSUFFICIENT_STOCK');
    }
    existing.quantity = newQty;
  } else {
    cart.items.push({ productId, sizeMl, quantity });
  }

  await cart.save();
  return getHydratedCart(userId);
}

async function updateItemQuantity(userId, itemId, quantity) {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new AppError('Cart not found', 404, 'CART_NOT_FOUND');
  }

  const item = cart.items.id(itemId);
  if (!item) {
    throw new AppError('Cart item not found', 404, 'CART_ITEM_NOT_FOUND');
  }

  const product = await Product.findById(item.productId);
  if (!product || product.isArchived) {
    throw new AppError('Product no longer available', 404, 'PRODUCT_NOT_FOUND');
  }
  if (product.availableStock < quantity) {
    throw new AppError('Requested quantity exceeds available stock', 400, 'INSUFFICIENT_STOCK');
  }

  item.quantity = quantity;
  await cart.save();
  return getHydratedCart(userId);
}

async function removeItem(userId, itemId) {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new AppError('Cart not found', 404, 'CART_NOT_FOUND');
  }
  const item = cart.items.id(itemId);
  if (!item) {
    throw new AppError('Cart item not found', 404, 'CART_ITEM_NOT_FOUND');
  }
  item.deleteOne();
  await cart.save();
  return getHydratedCart(userId);
}

async function clearCart(userId) {
  await Cart.findOneAndUpdate({ userId }, { items: [] });
  return getHydratedCart(userId);
}

module.exports = {
  resolveUnitPrice,
  getHydratedCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
};
