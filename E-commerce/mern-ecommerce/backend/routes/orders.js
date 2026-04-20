const express = require('express');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, data: {}, message: 'Cart is empty' });
    }

    for (const item of cart.items) {
      const product = await Product.findById(item.product._id);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          data: {},
          message: `Insufficient stock for ${item.name}`,
        });
      }
    }

    const subtotal = Number(cart.totalPrice.toFixed(2));
    const shippingCost = subtotal > 50 ? 0 : 5.99;
    const tax = Number((subtotal * 0.08).toFixed(2));
    const totalAmount = Number((subtotal + shippingCost + tax).toFixed(2));

    const order = await Order.create({
      user: req.user._id,
      items: cart.items.map((item) => ({
        product: item.product._id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
      })),
      shippingAddress: req.body.shippingAddress,
      paymentMethod: req.body.paymentMethod || 'Simulated Payment',
      subtotal,
      shippingCost,
      tax,
      totalAmount,
    });

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }

    cart.items = [];
    await cart.save();

    setTimeout(async () => {
      await Order.findByIdAndUpdate(order._id, {
        paymentStatus: 'paid',
        paidAt: new Date(),
      });
    }, 2000);

    const populated = await Order.findById(order._id)
      .populate('user', 'name email')
      .populate('items.product');

    return res.status(201).json({
      success: true,
      data: { order: populated },
      message: 'Order placed successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product')
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: { orders }, message: 'Orders fetched' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, data: {}, message: 'Order not found' });
    }

    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, data: {}, message: 'Forbidden' });
    }

    return res.json({ success: true, data: { order }, message: 'Order fetched' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, data: {}, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, data: {}, message: 'Forbidden' });
    }

    if (order.orderStatus !== 'placed') {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Only placed orders can be cancelled',
      });
    }

    order.orderStatus = 'cancelled';
    order.paymentStatus = 'failed';
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    return res.json({ success: true, data: { order }, message: 'Order cancelled' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

module.exports = router;
