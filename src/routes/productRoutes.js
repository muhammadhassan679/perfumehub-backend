const express = require('express');
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const {
  productSchema,
  productUpdateSchema,
  stockUpdateSchema,
  reviewCreateSchema,
} = require('../validators/schemas');

const router = express.Router();

router.get('/', productController.listProducts);
router.get('/:id', productController.getProductDetails);

router.post('/', protect, authorize('admin'), validate(productSchema), productController.createProduct);
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  validate(productUpdateSchema),
  productController.updateProduct
);
router.patch(
  '/:id/stock',
  protect,
  authorize('admin'),
  validate(stockUpdateSchema),
  productController.updateStock
);
router.delete('/:id', protect, authorize('admin'), productController.deleteProduct);

// Product Images CRUD (FR13)
router.post(
  '/:id/images',
  protect,
  authorize('admin'),
  upload.single('image'),
  productController.uploadProductImage
);
router.put(
  '/:id/images/:imageId',
  protect,
  authorize('admin'),
  upload.single('image'),
  productController.replaceProductImage
);
router.delete(
  '/:id/images/:imageId',
  protect,
  authorize('admin'),
  productController.deleteProductImage
);

// Product Reviews nested routes (FR12)
router.get('/:productId/reviews', reviewController.listProductReviews);
router.post(
  '/:productId/reviews',
  protect,
  validate(reviewCreateSchema),
  reviewController.createReview
);

module.exports = router;
