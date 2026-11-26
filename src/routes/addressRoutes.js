const express = require('express');
const addressController = require('../controllers/addressController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { addressSchema, addressUpdateSchema } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.get('/', addressController.listAddresses);
router.post('/', validate(addressSchema), addressController.createAddress);
router.patch('/:id', validate(addressUpdateSchema), addressController.updateAddress);
router.delete('/:id', addressController.deleteAddress);

module.exports = router;
