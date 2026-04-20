require("dotenv").config();

const path = require("node:path");
const express = require("express");
const cors = require("cors");

const { connectDB } = require("./database/db");

const authRoutes = require("./routes/auth");
const postsRoutes = require("./routes/posts");

const app = express();
const PORT = Number.parseInt(process.env.PORT, 10) || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRoutes);

app.use("/api", (req, res) => {
  return res.status(404).json({
    success: false,
    data: null,
    message: "API route not found"
  });
});

app.get("*", (req, res) => {
  return res.sendFile(path.join(__dirname, "public", "index.html"));
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Blog server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB Atlas:", error.message);
    process.exit(1);
  }
}

startServer();
