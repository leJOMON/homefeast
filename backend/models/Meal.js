
const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    cook: {
      type: String,
      required: true,
    },
    cuisine: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["Veg", "Non-Veg"],
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    rating: {
      type: Number,
      default: 0,
    },
    tag: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Meal", mealSchema);
