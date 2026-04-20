const mongoose = require('mongoose');
const slugify = require('slugify');

const specSchema = new mongoose.Schema(
  {
    key: String,
    value: String,
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, required: true },
    shortDesc: { type: String },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number },
    discount: { type: Number, default: 0 },
    category: {
      type: String,
      required: true,
      enum: [
        'Electronics',
        'Clothing',
        'Books',
        'Home & Kitchen',
        'Sports',
        'Beauty',
        'Toys',
        'Automotive',
        'Other',
      ],
    },
    subcategory: { type: String },
    brand: { type: String },
    images: [{ type: String }],
    thumbnail: { type: String },
    stock: { type: Number, required: true, default: 0 },
    sku: { type: String, unique: true },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String }],
    specs: [specSchema],
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', brand: 'text' });

productSchema.pre('save', function preSave(next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true, trim: true });
  }

  if (!this.shortDesc && this.description) {
    this.shortDesc = this.description.slice(0, 100);
  }

  if (!this.thumbnail && this.images && this.images.length > 0) {
    this.thumbnail = this.images[0];
  }

  return next();
});

module.exports = mongoose.model('Product', productSchema);
