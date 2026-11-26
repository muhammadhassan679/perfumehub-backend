const express = require('express');
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { cartAddSchema, cartUpdateSchema } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.get('/', cartController.getCart);
router.post('/items', validate(cartAddSchema), cartController.addToCart);
router.patch('/items/:itemId', validate(cartUpdateSchema), cartController.updateCartItem);
router.delete('/items/:itemId', cartController.removeCartItem);
router.delete('/', cartController.clearCart);

module.exports = router;
