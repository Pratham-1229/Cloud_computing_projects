require('dotenv').config();

const path = require('node:path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bcrypt = require('bcryptjs');

const connectDB = require('./config/db');
const Admin = require('./models/Admin');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const gradeRoutes = require('./routes/grades');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' }, message: 'Service is healthy' });
});

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    data: {},
    message: 'Route not found'
  });
});

app.use((error, req, res, next) => {
  console.error(error);

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      data: error.errors,
      message: 'Validation error'
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      data: error.keyValue,
      message: 'Duplicate value error'
    });
  }

  return res.status(500).json({
    success: false,
    data: {},
    message: 'Internal server error'
  });
});

const ensureDefaultAdmin = async () => {
  const existingAdmin = await Admin.findOne();

  if (!existingAdmin) {
    const email = process.env.DEFAULT_ADMIN_EMAIL || 'admin@school.com';
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@1234';
    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.create({
      username: 'admin',
      email,
      password: hashedPassword,
      role: 'admin'
    });

    console.log(`Default admin created: ${email}`);
  }
};

const bootstrap = async () => {
  await connectDB();
  await ensureDefaultAdmin();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

bootstrap().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
