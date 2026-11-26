const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

async function recalculateProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length === 0) {
    await Product.findByIdAndUpdate(productId, { avgRating: 0, reviewCount: 0 });
  } else {
    await Product.findByIdAndUpdate(productId, {
      avgRating: Number(stats[0].avgRating.toFixed(2)),
      reviewCount: stats[0].reviewCount,
    });
  }
}

async function createReview(userId, productId, { rating, comment }) {
  const product = await Product.findById(productId);
  if (!product || product.isArchived) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  const existing = await Review.findOne({ userId, productId });
  if (existing) {
    throw new AppError('You have already reviewed this product', 409, 'REVIEW_EXISTS');
  }

  const review = await Review.create({ userId, productId, rating, comment });
  await recalculateProductRating(productId);
  return review;
}

async function updateReview(reviewId, userId, updates) {
  const review = await Review.findOne({ _id: reviewId, userId });
  if (!review) {
    throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
  }

  if (updates.rating !== undefined) review.rating = updates.rating;
  if (updates.comment !== undefined) review.comment = updates.comment;
  await review.save();
  await recalculateProductRating(review.productId);
  return review;
}

async function deleteReview(reviewId, user) {
  const query = user.role === 'admin' ? { _id: reviewId } : { _id: reviewId, userId: user._id };
  const review = await Review.findOneAndDelete(query);
  if (!review) {
    throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
  }
  await recalculateProductRating(review.productId);
  return review;
}

module.exports = { createReview, updateReview, deleteReview, recalculateProductRating };
