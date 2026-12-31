const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const { router: expensesRouter } = require("./routes/expenses");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/expense_tracker";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const allowedOrigins = new Set([CLIENT_URL, "http://127.0.0.1:5173"]);

// Allow requests from the React frontend
app.use(
  cors({
    origin(origin, callback) {
      // Allow tools without an Origin header (like curl or Postman)
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Quick health check endpoint
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "database_disconnected",
    database: connected ? "connected" : "disconnected",
  });
});

// Return a clear error instead of hanging if MongoDB is disconnected
app.use("/api/expenses", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database is not connected. Make sure local MongoDB is running.",
    });
  }
  next();
});

app.use("/api/expenses", expensesRouter);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Central error handler so the server always sends clean JSON errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body." });
  }

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed by CORS." });
  }

  if (err.name === "ValidationError") {
    const errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format." });
  }

  console.error("Server error:", err.message);
  res.status(500).json({ message: "Something went wrong on the server." });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB:", MONGO_URI);

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Could not connect to MongoDB.");
    console.error("Check that your local MongoDB service is running and MONGO_URI in server/.env is correct.");
    console.error("Details:", err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
