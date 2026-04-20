const express = require('express');
const Product = require('../models/Product');
const Review = require('../models/Review');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/categories/list', async (_req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, category: '$_id', count: 1 } },
      { $sort: { category: 1 } },
    ]);

    return res.json({
      success: true,
      data: { categories },
      message: 'Category list fetched',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/featured/list', async (req, res) => {
  try {
    const limit = Number(req.query.limit || 8);
    const products = await Product.find({ isActive: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.json({
      success: true,
      data: { products },
      message: 'Featured products fetched',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/slug/:slug', async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true });

    if (!product) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }

    const reviews = await Review.find({ product: product._id }).populate('user', 'name avatar');
    const relatedProducts = await Product.find({
      category: product.category,
      isActive: true,
      _id: { $ne: product._id },
    })
      .limit(4)
      .sort({ rating: -1 });

    return res.json({
      success: true,
      data: { product, reviews, relatedProducts },
      message: 'Product fetched',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      rating,
      sort,
      page = 1,
      limit = 12,
      featured,
    } = req.query;

    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (featured === 'true') query.isFeatured = true;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (rating) query.rating = { $gte: Number(rating) };

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 },
      rating: { rating: -1 },
    };

    const currentPage = Number(page);
    const pageSize = Number(limit);
    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    return res.json({
      success: true,
      data: { products },
      message: 'Products fetched',
      pagination: {
        page: currentPage,
        limit: pageSize,
        total,
        pages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }

    const reviews = await Review.find({ product: product._id }).populate('user', 'name avatar');

    return res.json({
      success: true,
      data: { product, reviews },
      message: 'Product fetched',
    });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, data: {}, message: 'Product not found' });
    }

    const { rating, title, comment } = req.body;

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      name: req.user.name,
      rating,
      title,
      comment,
    });

    return res.status(201).json({ success: true, data: { review }, message: 'Review added' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        data: {},
        message: 'You already reviewed this product',
      });
    }
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

router.delete('/:id/reviews/:reviewId', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);

    if (!review || review.product.toString() !== req.params.id.toString()) {
      return res.status(404).json({ success: false, data: {}, message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, data: {}, message: 'Not your review' });
    }

    await Review.findByIdAndDelete(review._id);

    return res.json({ success: true, data: {}, message: 'Review deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, data: {}, message: error.message });
  }
});

module.exports = router;
