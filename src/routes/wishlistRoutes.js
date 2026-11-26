const express = require('express');
const wishlistController = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { wishlistAddSchema, wishlistUpdateSchema } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.get('/', wishlistController.getWishlist);
router.post('/', validate(wishlistAddSchema), wishlistController.addWishlistItem);
router.patch('/:id', validate(wishlistUpdateSchema), wishlistController.updateWishlistItem);
router.delete('/:id', wishlistController.removeWishlistItem);

module.exports = router;
