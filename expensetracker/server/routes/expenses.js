const express = require("express");
const mongoose = require("mongoose");
const { Expense, CATEGORIES, isValidDateString } = require("../models/Expense");

const router = express.Router();

// Round money values to 2 decimals to avoid JavaScript floating-point quirks
function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

// Validate a real month string in YYYY-MM format (01 to 12)
function isValidMonth(value) {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return false;
  }
  return true;
}

// Check incoming request body for create/update
function validateExpenseBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      isValid: false,
      errors: { form: "Request body must be a JSON object." },
      data: null,
    };
  }

  const errors = {};

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 80) {
    errors.title = "Title must be 80 characters or less.";
  }

  const rawAmount = body.amount;
  const amount =
    typeof rawAmount === "string" && rawAmount.trim() === ""
      ? NaN
      : Number(rawAmount);
  const roundedAmount = Number.isFinite(amount) ? roundMoney(amount) : NaN;
  if (!Number.isFinite(roundedAmount) || roundedAmount < 0.01) {
    errors.amount = "Amount must be a number of at least 0.01.";
  } else if (roundedAmount > 10000000) {
    errors.amount = "Amount must be 10,000,000 or less.";
  }

  const category = typeof body.category === "string" ? body.category.trim() : "";
  if (!CATEGORIES.includes(category)) {
    errors.category = "Please choose a valid category.";
  }

  const date = typeof body.date === "string" ? body.date.trim() : "";
  if (!isValidDateString(date)) {
    errors.date = "Please choose a valid date (YYYY-MM-DD).";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      title,
      amount: roundedAmount,
      category,
      date,
    },
  };
}

// GET /api/expenses?category=Food&month=2026-12
// Lists expenses with optional filters plus totals
router.get("/", async (req, res, next) => {
  try {
    const { category, month } = req.query;
    const filter = {};

    if (category && category !== "All") {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ message: "Invalid category filter." });
      }
      filter.category = category;
    }

    if (month) {
      if (!isValidMonth(month)) {
        return res.status(400).json({ message: "Month filter must use YYYY-MM format." });
      }
      filter.date = { $regex: `^${month}-` };
    }

    const [expenses, overallAgg] = await Promise.all([
      Expense.find(filter).sort({ date: -1, createdAt: -1 }),
      Expense.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    ]);

    const filteredTotal = roundMoney(
      expenses.reduce((sum, item) => sum + item.amount, 0)
    );
    const overallTotal = roundMoney(overallAgg[0]?.total || 0);

    res.json({
      expenses,
      total: filteredTotal,
      overallTotal,
      count: expenses.length,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/expenses — Add a new expense
router.post("/", async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateExpenseBody(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted fields.",
        errors,
      });
    }

    const expense = await Expense.create(data);
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
});

// PUT /api/expenses/:id — Update an existing expense
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid expense ID." });
    }

    const { isValid, errors, data } = validateExpenseBody(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: "Please fix the highlighted fields.",
        errors,
      });
    }

    const updated = await Expense.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Expense not found." });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/expenses/:id — Delete an expense
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid expense ID." });
    }

    const deleted = await Expense.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Expense not found." });
    }

    res.json({ message: "Expense deleted.", id: deleted._id });
  } catch (err) {
    next(err);
  }
});

module.exports = { router, validateExpenseBody, isValidMonth, roundMoney };
