const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const buildToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '8h' });

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Email and password are required'
      });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });

    if (!admin) {
      return res.status(401).json({
        success: false,
        data: {},
        message: 'Invalid credentials'
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        data: {},
        message: 'Invalid credentials'
      });
    }

    const token = buildToken(admin._id);

    return res.json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          role: admin.role
        }
      },
      message: 'Login successful'
    });
  } catch (error) {
    next(error);
  }
});

router.post('/register', authMiddleware, async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'Username, email and password are required'
      });
    }

    const existing = await Admin.findOne({
      $or: [{ email: email.toLowerCase() }, { username }]
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        data: {},
        message: 'Admin with this email or username already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await Admin.create({
      username,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    return res.status(201).json({
      success: true,
      data: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      },
      message: 'Admin registered successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  res.json({
    success: true,
    data: req.admin,
    message: 'Current admin profile fetched successfully'
  });
});

module.exports = router;
