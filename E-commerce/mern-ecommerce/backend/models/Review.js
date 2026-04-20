const mongoose = require('mongoose');
const Product = require('./Product');

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

reviewSchema.index({ product: 1, user: 1 }, { unique: true });

async function recalculateProductRating(productId) {
  const stats = await mongoose.model('Review').aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats.length ? Number(stats[0].avgRating.toFixed(1)) : 0;
  const count = stats.length ? stats[0].count : 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avgRating,
    numReviews: count,
  });
}

reviewSchema.post('save', async function postSave() {
  await recalculateProductRating(this.product);
});

reviewSchema.post('findOneAndDelete', async function postDelete(doc) {
  if (doc) {
    await recalculateProductRating(doc.product);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
