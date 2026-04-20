const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/wishlist', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    return res.json({
      success: true,
      data: { wishlist: user.wishlist },
      message: 'Wishlist fetched',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.post('/wishlist/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }

    const user = await User.findById(req.user._id);
    if (!user.wishlist.includes(product._id)) {
      user.wishlist.push(product._id);
      await user.save();
    }

    const populated = await User.findById(req.user._id).populate('wishlist');

    return res.json({
      success: true,
      data: { wishlist: populated.wishlist },
      message: 'Added to wishlist',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.delete('/wishlist/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.wishlist = user.wishlist.filter((p) => p.toString() !== req.params.id.toString());
    await user.save();

    const populated = await User.findById(req.user._id).populate('wishlist');

    return res.json({
      success: true,
      data: { wishlist: populated.wishlist },
      message: 'Removed from wishlist',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.post('/address', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const address = req.body;

    if (address.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    user.addresses.push(address);
    await user.save();

    return res.status(201).json({
      success: true,
      data: { addresses: user.addresses },
      message: 'Address added',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/address/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const idx = user.addresses.findIndex((a) => a._id.toString() === req.params.id.toString());

    if (idx === -1) {
      return res.status(404).json({ success: false, data: {}, message: 'Address not found' });
    }

    if (req.body.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    user.addresses[idx] = { ...user.addresses[idx].toObject(), ...req.body };
    await user.save();

    return res.json({ success: true, data: { addresses: user.addresses }, message: 'Address updated' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.delete('/address/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.id.toString());
    await user.save();

    return res.json({ success: true, data: { addresses: user.addresses }, message: 'Address deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

module.exports = router;
