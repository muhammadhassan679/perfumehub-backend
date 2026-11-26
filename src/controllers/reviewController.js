const Review = require('../models/Review');
const reviewService = require('../services/reviewService');
const asyncHandler = require('../utils/asyncHandler');

const listProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ productId: req.params.productId })
    .populate('userId', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user._id, req.params.productId, req.body);
  res.status(201).json({ success: true, data: review });
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await reviewService.updateReview(req.params.id, req.user._id, req.body);
  res.json({ success: true, data: review });
});

const deleteReview = asyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.params.id, req.user);
  res.json({ success: true, message: 'Review deleted' });
});

module.exports = { listProductReviews, createReview, updateReview, deleteReview };
