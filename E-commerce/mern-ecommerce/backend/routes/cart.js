const express = require('express');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate('items.product');
  }
  return cart;
}

router.get('/', protect, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    return res.json({ success: true, data: { cart }, message: 'Cart fetched' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.post('/add', protect, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }

    const cart = await getOrCreateCart(req.user._id);
    const existing = cart.items.find((item) => item.product.toString() === productId.toString());

    if (existing) {
      existing.quantity = Math.min(existing.quantity + Number(quantity), product.stock || 1);
      existing.stock = product.stock;
      existing.price = product.price;
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        price: product.price,
        image: product.thumbnail,
        quantity: Math.min(Number(quantity), product.stock || 1),
        stock: product.stock,
      });
    }

    await cart.save();
    const populated = await Cart.findById(cart._id).populate('items.product');

    return res.json({ success: true, data: { cart: populated }, message: 'Item added to cart' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/update', protect, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.find((i) => i.product.toString() === productId.toString());

    if (!item) {
      return res.status(404).json({ success: false, data: {}, message: 'Cart item not found' });
    }

    item.quantity = Math.max(1, Number(quantity));
    await cart.save();

    return res.json({ success: true, data: { cart }, message: 'Cart updated' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.delete('/remove/:productId', protect, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId.toString());
    await cart.save();
    return res.json({ success: true, data: { cart }, message: 'Item removed from cart' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.delete('/clear', protect, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();
    return res.json({ success: true, data: { cart }, message: 'Cart cleared' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.post('/sync', protect, async (req, res) => {
  try {
    const { items = [] } = req.body;
    const cart = await getOrCreateCart(req.user._id);

    for (const guestItem of items) {
      const product = await Product.findById(guestItem.product || guestItem.productId);
      if (!product || !product.isActive) continue;

      const pid = product._id.toString();
      const existing = cart.items.find((i) => i.product.toString() === pid);
      const qty = Number(guestItem.quantity || 1);

      if (existing) {
        existing.quantity = Math.min(existing.quantity + qty, product.stock || 1);
      } else {
        cart.items.push({
          product: product._id,
          name: product.name,
          price: product.price,
          image: product.thumbnail,
          quantity: Math.min(qty, product.stock || 1),
          stock: product.stock,
        });
      }
    }

    await cart.save();
    const populated = await Cart.findById(cart._id).populate('items.product');

    return res.json({ success: true, data: { cart: populated }, message: 'Cart synced' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

module.exports = router;
