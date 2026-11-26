const express = require('express');
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { categorySchema } = require('../validators/schemas');

const router = express.Router();

router.get('/', categoryController.listCategories);
router.get('/:id', categoryController.getCategory);

router.post('/', protect, authorize('admin'), validate(categorySchema), categoryController.createCategory);
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  validate(categorySchema.partial()),
  categoryController.updateCategory
);
router.delete('/:id', protect, authorize('admin'), categoryController.deleteCategory);

module.exports = router;
