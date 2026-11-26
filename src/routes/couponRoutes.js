const express = require('express');
const couponController = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { couponSchema, couponUpdateSchema, couponValidateSchema } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.post('/validate', validate(couponValidateSchema), couponController.validateCoupon);

router.get('/', authorize('admin'), couponController.listCoupons);
router.post('/', authorize('admin'), validate(couponSchema), couponController.createCoupon);
router.patch('/:id', authorize('admin'), validate(couponUpdateSchema), couponController.updateCoupon);
router.delete('/:id', authorize('admin'), couponController.deleteCoupon);

module.exports = router;
