const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { reviewUpdateSchema } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.patch('/:id', validate(reviewUpdateSchema), reviewController.updateReview);
router.delete('/:id', reviewController.deleteReview);

module.exports = router;
