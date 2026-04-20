const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.post('/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json({ success: true, data: { product }, message: 'Product created' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }

    return res.json({ success: true, data: { product }, message: 'Product updated' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }
    return res.json({ success: true, data: {}, message: 'Product deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/products/:id/toggle', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }

    product.isActive = !product.isActive;
    await product.save();

    return res.json({
      success: true,
      data: { product },
      message: `Product ${product.isActive ? 'activated' : 'deactivated'}`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const query = {};
    if (req.query.status) query.orderStatus = req.query.status;

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('items.product')
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: { orders }, message: 'All orders fetched' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, data: {}, message: 'Order not found' });
    }

    const { orderStatus } = req.body;
    order.orderStatus = orderStatus || order.orderStatus;
    if (orderStatus === 'delivered') order.deliveredAt = new Date();
    await order.save();

    return res.json({ success: true, data: { order }, message: 'Order status updated' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/users', async (_req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    return res.json({ success: true, data: { users }, message: 'Users fetched' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, data: {}, message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.json({
      success: true,
      data: { user: { ...user.toObject(), password: undefined } },
      message: `User ${user.isActive ? 'activated' : 'banned'}`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/stats', async (_req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
    ]);

    const revenueAgg = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    const recentOrders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email');

    const salesByCategory = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productData',
        },
      },
      { $unwind: '$productData' },
      {
        $group: {
          _id: '$productData.category',
          quantity: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
        },
      },
      { $project: { _id: 0, category: '$_id', quantity: 1, revenue: 1 } },
      { $sort: { revenue: -1 } },
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);

    const revenueByMonth = await Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, paymentStatus: 'paid' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          label: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          revenue: 1,
          orders: 1,
        },
      },
    ]);

    return res.json({
      success: true,
      data: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        recentOrders,
        salesByCategory,
        revenueByMonth,
      },
      message: 'Admin stats fetched',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

module.exports = router;
