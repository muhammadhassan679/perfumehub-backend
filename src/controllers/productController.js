const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { Order } = require('../models/Order');
const cloudinaryIntegration = require('../integrations/cloudinary');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const listProducts = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    brand,
    fragranceType,
    gender,
    minPrice,
    maxPrice,
    inStock,
    featured,
    popular,
    sort = '-createdAt',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = { isArchived: false };

  if (q) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { brand: regex }, { fragranceType: regex }, { description: regex }];
  }
  if (category) filter.categoryId = category;
  if (brand) filter.brand = new RegExp(`^${brand.trim()}$`, 'i');
  if (fragranceType) filter.fragranceType = fragranceType;
  if (gender) filter.gender = gender;
  if (featured === 'true') filter.isFeatured = true;
  if (popular === 'true') filter.isPopular = true;

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }

  if (inStock === 'true') {
    filter.$expr = { $gt: [{ $subtract: ['$stockQty', '$reservedQty'] }, 0] };
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { avgRating: -1 },
    newest: { createdAt: -1 },
    '-createdAt': { createdAt: -1 },
  };
  const sortObj = sortMap[sort] || { createdAt: -1 };

  const [products, total] = await Promise.all([
    Product.find(filter).populate('categoryId', 'name').sort(sortObj).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

const getProductDetails = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('categoryId', 'name');
  if (!product || product.isArchived) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }
  const reviews = await Review.find({ productId: product._id })
    .populate('userId', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { product, reviews } });
});

const createProduct = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.body.categoryId);
  if (!category || category.isArchived) {
    throw new AppError('Valid category is required', 400, 'INVALID_CATEGORY');
  }

  const sizes =
    req.body.sizes && req.body.sizes.length > 0
      ? req.body.sizes
      : [{ sizeMl: 100, price: req.body.price }];

  const product = await Product.create({ ...req.body, sizes });
  res.status(201).json({ success: true, data: product });
});

const updateProduct = asyncHandler(async (req, res) => {
  if (req.body.categoryId) {
    const category = await Category.findById(req.body.categoryId);
    if (!category || category.isArchived) {
      throw new AppError('Valid category is required', 400, 'INVALID_CATEGORY');
    }
  }
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  res.json({ success: true, data: product });
});

const updateStock = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');

  if (req.body.stockQty < product.reservedQty) {
    throw new AppError(
      `Stock cannot be less than currently reserved quantity (${product.reservedQty})`,
      400,
      'INVALID_STOCK'
    );
  }
  product.stockQty = req.body.stockQty;
  await product.save();
  res.json({ success: true, data: product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const referencedInOrders = await Order.exists({ 'items.productId': req.params.id });
  if (referencedInOrders) {
    const archived = await Product.findByIdAndUpdate(
      req.params.id,
      { isArchived: true },
      { new: true }
    );
    if (!archived) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    return res.json({ success: true, archived: true, data: archived });
  }

  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  return res.json({ success: true, archived: false, message: 'Product deleted' });
});

const uploadProductImage = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  if (!req.file) throw new AppError('Image file is required', 400, 'FILE_REQUIRED');

  const uploaded = await cloudinaryIntegration.uploadImage(req.file.buffer, req.file.originalname);
  const isPrimary = req.body.isPrimary === 'true' || product.images.length === 0;
  if (isPrimary) {
    product.images.forEach((img) => {
      img.isPrimary = false;
    });
  }

  product.images.push({ url: uploaded.url, publicId: uploaded.publicId, isPrimary });
  await product.save();
  res.status(201).json({ success: true, data: product.images });
});

const replaceProductImage = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  const image = product.images.id(req.params.imageId);
  if (!image) throw new AppError('Image not found', 404, 'IMAGE_NOT_FOUND');
  if (!req.file) throw new AppError('Image file is required', 400, 'FILE_REQUIRED');

  await cloudinaryIntegration.deleteImage(image.publicId);
  const uploaded = await cloudinaryIntegration.uploadImage(req.file.buffer, req.file.originalname);
  image.url = uploaded.url;
  image.publicId = uploaded.publicId;
  await product.save();
  res.json({ success: true, data: product.images });
});

const deleteProductImage = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  const image = product.images.id(req.params.imageId);
  if (!image) throw new AppError('Image not found', 404, 'IMAGE_NOT_FOUND');

  await cloudinaryIntegration.deleteImage(image.publicId);
  image.deleteOne();
  await product.save();
  res.json({ success: true, data: product.images });
});

module.exports = {
  listProducts,
  getProductDetails,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
  uploadProductImage,
  replaceProductImage,
  deleteProductImage,
};
