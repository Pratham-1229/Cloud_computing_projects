const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    image: String,
    quantity: { type: Number, default: 1, min: 1 },
    stock: Number,
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [cartItemSchema],
    totalPrice: { type: Number, default: 0 },
    totalItems: { type: Number, default: 0 },
  },
  { timestamps: true }
);

cartSchema.methods.recalculateTotals = function recalculateTotals() {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalPrice = Number(
    this.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
};

cartSchema.pre('save', function preSave(next) {
  this.recalculateTotals();
  next();
});

module.exports = mongoose.model('Cart', cartSchema);
