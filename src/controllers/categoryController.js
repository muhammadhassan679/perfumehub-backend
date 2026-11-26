const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const listCategories = asyncHandler(async (req, res) => {
  const includeArchived = req.query.includeArchived === 'true';
  const filter = includeArchived ? {} : { isArchived: false };
  const categories = await Category.find(filter).sort({ name: 1 });
  res.json({ success: true, data: categories });
});

const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  res.json({ success: true, data: category });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  res.json({ success: true, data: category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const activeProducts = await Product.countDocuments({
    categoryId: req.params.id,
    isArchived: false,
  });
  if (activeProducts > 0) {
    throw new AppError(
      'Cannot delete category while active products reference it',
      409,
      'CATEGORY_IN_USE'
    );
  }
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isArchived: true },
    { new: true }
  );
  if (!category) throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  res.json({ success: true, data: category });
});

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
