const mongoose = require('mongoose');

const productImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true, default: '' },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: true }
);

const sizeOptionSchema = new mongoose.Schema(
  {
    sizeMl: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    brand: { type: String, required: true, trim: true, maxlength: 100, index: true },
    fragranceType: {
      type: String,
      required: true,
      trim: true,
      enum: ['Floral', 'Woody', 'Oriental', 'Fresh', 'Citrus', 'Aromatic', 'Other'],
      index: true,
    },
    gender: {
      type: String,
      enum: ['Men', 'Women', 'Unisex'],
      default: 'Unisex',
      index: true,
    },
    description: { type: String, required: true, trim: true },
    notes: {
      top: { type: [String], default: [] },
      heart: { type: [String], default: [] },
      base: { type: [String], default: [] },
    },
    price: { type: Number, required: true, min: 0, index: true },
    sizes: { type: [sizeOptionSchema], default: [{ sizeMl: 100, price: 0 }] },
    stockQty: { type: Number, required: true, min: 0, default: 0 },
    reservedQty: { type: Number, required: true, min: 0, default: 0 },
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    images: { type: [productImageSchema], default: [] },
    isFeatured: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text', fragranceType: 'text', description: 'text' });

productSchema.virtual('availableStock').get(function getAvailableStock() {
  return Math.max(0, this.stockQty - this.reservedQty);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
