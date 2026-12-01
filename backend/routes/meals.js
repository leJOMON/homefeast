
const express = require("express");
const router = express.Router();
const Meal = require("../models/Meal");
const protectAdmin = require("../middleware/auth");

// GET: Retrieve all meals
router.get("/", async (req, res) => {
  try {
    const meals = await Meal.find();
    res.status(200).json(meals);
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve meals",
      error: error.message,
    });
  }
});

// POST: Add a new meal
router.post("/", protectAdmin, async (req, res) => {
  try {
    const newMeal = new Meal(req.body);
    const savedMeal = await newMeal.save();

    res.status(201).json({
      message: "Meal added successfully!",
      meal: savedMeal,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to add meal",
      error: error.message,
    });
  }
});

module.exports = router;
