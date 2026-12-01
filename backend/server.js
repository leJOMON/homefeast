
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const mealRoutes = require("./routes/meals");
const orderRoutes = require("./routes/orders");
const authRoutes = require("./routes/auth");

// Middleware
app.use(cors());
app.use(express.json());

// Test API route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the HomeFeast API!",
    status: "Server is running",
  });
});
app.use("/api/meals", mealRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`HomeFeast server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
