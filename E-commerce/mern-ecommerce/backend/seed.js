const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Review = require('./models/Review');
const Order = require('./models/Order');
const Cart = require('./models/Cart');

dotenv.config();

const categories = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Kitchen',
  'Sports',
  'Beauty',
  'Toys',
  'Automotive',
];

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const sampleSpecs = [
  { key: 'Material', value: 'Premium' },
  { key: 'Warranty', value: '1 Year' },
  { key: 'Origin', value: 'Imported' },
];

const createProducts = () => {
  const products = [];

  for (let i = 0; i < 24; i += 1) {
    const category = categories[i % categories.length];
    const price = rand(12, 350);
    const originalPrice = price + rand(10, 80);
    const discount = Math.round(((originalPrice - price) / originalPrice) * 100);
    const imageBase = `https://via.placeholder.com/500?text=Product+${i + 1}`;

    products.push({
      name: `${category} Item ${i + 1}`,
      description: `Detailed description for ${category} Item ${i + 1}. Built for quality, comfort, and long-lasting daily usage in your shopping journey.`,
      shortDesc: `Short summary for ${category} Item ${i + 1}.`,
      price,
      originalPrice,
      discount,
      category,
      subcategory: `${category} Subtype`,
      brand: `Brand ${String.fromCharCode(65 + (i % 6))}`,
      images: [imageBase, `${imageBase}+View2`, `${imageBase}+View3`],
      thumbnail: imageBase,
      stock: rand(5, 50),
      sku: `SKU-${1000 + i}`,
      isFeatured: i < 8,
      isActive: true,
      tags: ['trending', 'quality', category.toLowerCase()],
      specs: sampleSpecs,
    });
  }

  return products;
};

const createUsers = () => {
  const users = [
    {
      name: 'Admin One',
      email: 'admin1@example.com',
      password: 'Password123!',
      role: 'admin',
      phone: '1234567890',
    },
    {
      name: 'Admin Two',
      email: 'admin2@example.com',
      password: 'Password123!',
      role: 'admin',
      phone: '1234567891',
    },
  ];

  for (let i = 1; i <= 5; i += 1) {
    users.push({
      name: `Sample User ${i}`,
      email: `user${i}@example.com`,
      password: 'Password123!',
      role: 'user',
      phone: `55500000${i}`,
    });
  }

  return users;
};

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Review.deleteMany(),
      Order.deleteMany(),
      Cart.deleteMany(),
      Product.deleteMany(),
      User.deleteMany(),
    ]);

    const users = await User.insertMany(createUsers());
    const products = await Product.insertMany(createProducts());

    const normalUsers = users.filter((u) => u.role === 'user');

    const reviewDocs = [];
    for (let i = 0; i < 18; i += 1) {
      const product = products[i % products.length];
      const user = normalUsers[i % normalUsers.length];
      reviewDocs.push({
        product: product._id,
        user: user._id,
        name: user.name,
        rating: rand(3, 5),
        title: `Great product ${i + 1}`,
        comment: `I liked this product #${i + 1}. Good value and quality.`,
      });
    }

    await Review.insertMany(reviewDocs, { ordered: false });

    const refreshedProducts = await Product.find();
    for (const product of refreshedProducts) {
      const reviews = await Review.find({ product: product._id });
      if (reviews.length > 0) {
        const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        product.rating = Number(avg.toFixed(1));
        product.numReviews = reviews.length;
      }
      await product.save();
    }

    const statuses = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

    const orderDocs = [];
    for (let i = 0; i < 10; i += 1) {
      const user = normalUsers[i % normalUsers.length];
      const itemOne = products[(i * 2) % products.length];
      const itemTwo = products[(i * 2 + 1) % products.length];

      const items = [
        {
          product: itemOne._id,
          name: itemOne.name,
          price: itemOne.price,
          image: itemOne.thumbnail,
          quantity: rand(1, 2),
        },
        {
          product: itemTwo._id,
          name: itemTwo.name,
          price: itemTwo.price,
          image: itemTwo.thumbnail,
          quantity: rand(1, 3),
        },
      ];

      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shippingCost = subtotal > 50 ? 0 : 5.99;
      const tax = Number((subtotal * 0.08).toFixed(2));

      orderDocs.push({
        user: user._id,
        items,
        shippingAddress: {
          street: '123 Demo Street',
          city: 'Seattle',
          state: 'WA',
          zipCode: '98101',
          country: 'USA',
        },
        paymentMethod: 'Simulated Payment',
        paymentStatus: i % 2 === 0 ? 'paid' : 'pending',
        orderStatus: statuses[i % statuses.length],
        subtotal,
        shippingCost,
        tax,
        totalAmount: Number((subtotal + shippingCost + tax).toFixed(2)),
      });
    }

    await Order.insertMany(orderDocs);

    console.log('Seed completed: users, products, reviews, orders created.');
    process.exit(0);
  } catch (error) {
    console.error(`Seed error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
