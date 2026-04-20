const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../database/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitize(value) {
  return typeof value === "string" ? value.trim() : "";
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    data: null,
    message
  });
}

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

router.post("/register", async (req, res) => {
  try {
    const username = sanitize(req.body.username);
    const email = sanitize(req.body.email).toLowerCase();
    const password = sanitize(req.body.password);

    if (!username || !email || !password) {
      return sendError(res, 400, "Username, email, and password are required");
    }

    if (!emailRegex.test(email)) {
      return sendError(res, 400, "Invalid email format");
    }

    if (password.length < 6) {
      return sendError(res, 400, "Password must be at least 6 characters long");
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    }).lean();

    if (existingUser) {
      return sendError(res, 409, "Email or username already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const createdUser = await User.create({
      username,
      email,
      password: hashedPassword
    });

    const user = {
      id: createdUser._id.toString(),
      username: createdUser.username,
      email: createdUser.email,
      created_at: createdUser.created_at
    };

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      data: { user, token },
      message: "Registration successful"
    });
  } catch (error) {
    console.error("Register error:", error);
    return sendError(res, 500, "Failed to register user");
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = sanitize(req.body.email).toLowerCase();
    const password = sanitize(req.body.password);

    if (!email || !password) {
      return sendError(res, 400, "Email and password are required");
    }

    const userWithPassword = await User.findOne({ email }).lean();

    if (!userWithPassword) {
      return sendError(res, 401, "Invalid credentials");
    }

    const isMatch = await bcrypt.compare(password, userWithPassword.password);

    if (!isMatch) {
      return sendError(res, 401, "Invalid credentials");
    }

    const user = {
      id: userWithPassword._id.toString(),
      username: userWithPassword.username,
      email: userWithPassword.email,
      created_at: userWithPassword.created_at
    };

    const token = generateToken(user);

    return res.json({
      success: true,
      data: { user, token },
      message: "Login successful"
    });
  } catch (error) {
    console.error("Login error:", error);
    return sendError(res, 500, "Failed to login");
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).lean();

    if (!user) {
      return sendError(res, 404, "User not found");
    }

    return res.json({
      success: true,
      data: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        created_at: user.created_at
      },
      message: "Current user fetched successfully"
    });
  } catch (error) {
    console.error("Fetch current user error:", error);
    return sendError(res, 500, "Failed to fetch current user");
  }
});

module.exports = router;
