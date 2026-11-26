const Address = require('../models/Address');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ userId: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });
  res.json({ success: true, data: addresses });
});

const createAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }
  const address = await Address.create({ ...req.body, userId: req.user._id });
  res.status(201).json({ success: true, data: address });
});

const updateAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!address) throw new AppError('Address not found', 404, 'ADDRESS_NOT_FOUND');
  res.json({ success: true, data: address });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!address) throw new AppError('Address not found', 404, 'ADDRESS_NOT_FOUND');
  res.json({ success: true, message: 'Address deleted' });
});

module.exports = { listAddresses, createAddress, updateAddress, deleteAddress };
