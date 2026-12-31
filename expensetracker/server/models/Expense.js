const mongoose = require("mongoose");

const CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Health",
  "Entertainment",
  "Other",
];

// Validates that a string is a real calendar date in YYYY-MM-DD format
function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Each expense document saved in MongoDB follows this structure
const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      minlength: [1, "Title cannot be empty."],
      maxlength: [80, "Title must be 80 characters or less."],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required."],
      min: [0.01, "Amount must be greater than 0."],
      max: [10000000, "Amount must be 10,000,000 or less."],
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      enum: {
        values: CATEGORIES,
        message: "Please choose a valid category.",
      },
    },
    // Stored as YYYY-MM-DD so sorting and month filtering avoid timezone shifts
    date: {
      type: String,
      required: [true, "Date is required."],
      validate: {
        validator: isValidDateString,
        message: "Date must be a valid YYYY-MM-DD date.",
      },
    },
  },
  {
    timestamps: true,
  }
);

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = { Expense, CATEGORIES, isValidDateString };
