const express = require('express');
const orderController = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  checkoutSummarySchema,
  placeOrderSchema,
  orderStatusUpdateSchema,
} = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.post('/checkout-summary', validate(checkoutSummarySchema), orderController.checkoutSummary);
router.post('/', validate(placeOrderSchema), orderController.placeOrder);
router.get('/my', orderController.listMyOrders);
router.get('/all', authorize('admin'), orderController.listAllOrders);
router.get('/:id', orderController.getOrderDetails);
router.post('/:id/cancel', orderController.cancelMyOrder);
router.patch(
  '/:id/status',
  authorize('admin'),
  validate(orderStatusUpdateSchema),
  orderController.updateOrderStatus
);

module.exports = router;
