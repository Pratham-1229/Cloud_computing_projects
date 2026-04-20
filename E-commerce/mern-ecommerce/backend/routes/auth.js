const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const generateToken = require('../utils/generateToken');

const router = express.Router();

const userPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  phone: user.phone,
  addresses: user.addresses,
  wishlist: user.wishlist,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Name, email, and password are required',
      });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'User already exists',
      });
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      data: { token, user: userPayload(user) },
      message: 'Registration successful',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !user.isActive || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        data: {},
        message: 'Invalid credentials or user inactive',
      });
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      data: { token, user: userPayload(user) },
      message: 'Login successful',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/me', protect, async (req, res) => {
  return res.json({
    success: true,
    data: { user: req.user },
    message: 'Profile fetched',
  });
});

router.put('/me', protect, async (req, res) => {
  try {
    const { name, phone, avatar, email } = req.body;
    const user = await User.findById(req.user._id);

    user.name = name ?? user.name;
    user.phone = phone ?? user.phone;
    user.avatar = avatar ?? user.avatar;
    if (email) user.email = email;

    await user.save();

    return res.json({
      success: true,
      data: { user: userPayload(user) },
      message: 'Profile updated',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    return res.json({
      success: true,
      data: {},
      message: 'Password updated successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

module.exports = router;
