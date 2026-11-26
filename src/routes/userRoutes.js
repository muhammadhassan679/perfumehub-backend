const express = require('express');
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateProfileSchema, adminUpdateUserSchema } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.get('/me', userController.getProfile);
router.patch('/me', validate(updateProfileSchema), userController.updateProfile);
router.delete('/me', userController.deactivateAccount);

router.get('/', authorize('admin'), userController.listUsers);
router.patch('/:id', authorize('admin'), validate(adminUpdateUserSchema), userController.adminUpdateUser);

module.exports = router;
