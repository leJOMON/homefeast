
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Meal = require("../models/Meal");
const Order = require("../models/Order");
const protectAdmin = require("../middleware/auth");

// POST /api/orders - place a new order
router.post("/", async (req, res) => {
  try {
    const { customer, items, selectedPlan } = req.body;

    // Validate customer details
    if (
      !customer?.name?.trim() ||
      !customer?.phone?.trim() ||
      !customer?.address?.trim()
    ) {
      return res.status(400).json({
        message: "Name, phone number and delivery address are required.",
      });
    }

    // Validate meal items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your order must contain at least one meal.",
      });
    }

    if (!["Daily", "Weekly", "Monthly"].includes(selectedPlan)) {
      return res.status(400).json({
        message: "Please select a valid meal plan.",
      });
    }

    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.mealId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message: "One or more meal items are invalid.",
        });
      }
    }

    // Retrieve actual meal details and prices from MongoDB
    const mealIds = items.map((item) => item.mealId);
    const meals = await Meal.find({ _id: { $in: mealIds } });

    if (meals.length !== new Set(mealIds).size) {
      return res.status(400).json({
        message: "One or more meals could not be found.",
      });
    }

    // Build order items using trusted database data
    const orderItems = items.map((item) => {
      const meal = meals.find(
        (meal) => meal._id.toString() === item.mealId
      );

      return {
        meal: meal._id,
        name: meal.name,
        cook: meal.cook,
        price: meal.price,
        quantity: item.quantity,
      };
    });

    const total = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const orderNumber =
      `HF${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = new Order({
      orderNumber,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        instructions: customer.instructions?.trim() || "",
      },
      items: orderItems,
      selectedPlan,
      total,
    });

    const savedOrder = await newOrder.save();

    return res.status(201).json({
      message: "Order placed successfully!",
      order: savedOrder,
    });
  } catch (error) {
    console.error("Order creation failed:", error);

    return res.status(500).json({
      message: "Failed to place order.",
      error: error.message,
    });
  }
});

// GET /api/orders - retrieve all orders for the admin
router.get("/", protectAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve orders",
      error: error.message,
    });
  }
});

// PATCH /api/orders/:id/status - update an order's status
router.patch("/:id/status", protectAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "Placed",
      "Preparing",
      "Delivered",
      "Cancelled",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order status updated successfully!",
      order: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update order status",
      error: error.message,
    });
  }
});

module.exports = router;
