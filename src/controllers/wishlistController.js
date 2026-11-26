const WishlistItem = require('../models/WishlistItem');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getWishlist = asyncHandler(async (req, res) => {
  const items = await WishlistItem.find({ userId: req.user._id })
    .populate('productId', 'name brand price images avgRating stockQty isArchived')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: items });
});

const addWishlistItem = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.body.productId);
  if (!product || product.isArchived) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  const existing = await WishlistItem.findOne({
    userId: req.user._id,
    productId: req.body.productId,
  });
  if (existing) {
    throw new AppError('Product is already in your wishlist', 409, 'WISHLIST_DUPLICATE');
  }

  const item = await WishlistItem.create({
    userId: req.user._id,
    productId: req.body.productId,
    note: req.body.note || '',
  });
  res.status(201).json({ success: true, data: item });
});

const updateWishlistItem = asyncHandler(async (req, res) => {
  const item = await WishlistItem.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { note: req.body.note },
    { new: true }
  );
  if (!item) throw new AppError('Wishlist item not found', 404, 'WISHLIST_NOT_FOUND');
  res.json({ success: true, data: item });
});

const removeWishlistItem = asyncHandler(async (req, res) => {
  const item = await WishlistItem.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!item) throw new AppError('Wishlist item not found', 404, 'WISHLIST_NOT_FOUND');
  res.json({ success: true, message: 'Removed from wishlist' });
});

module.exports = { getWishlist, addWishlistItem, updateWishlistItem, removeWishlistItem };
