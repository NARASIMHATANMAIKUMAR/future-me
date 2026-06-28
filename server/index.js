require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const express = require("express");
const session = require("express-session");
const path = require("path");
const cors = require("cors");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for enabling CORS
app.use(cors());

// Parse request bodies (JSON and URL-encoded)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session setup for memory context tracking
app.use(
  session({
    secret: process.env.SESSION_SECRET || "temporal_default_secret_37281",
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: false, // Set to true if running over HTTPS
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Serve static frontend assets from the public directory
app.use(express.static(path.join(__dirname, "../public")));

// Backend APIs
app.use("/api", apiRoutes);

// Catch-all route to serve the SPA index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err.stack);
  res.status(500).json({
    success: false,
    message: "A severe temporal displacement occurred. Check backend logs.",
    error: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` FutureMe Engine Active: http://localhost:${PORT}`);
  console.log(` Time Coordinate: ${new Date().toISOString()}`);
  console.log(` Mode: Production-ready Node.js/Express Server`);
  console.log(`==================================================`);
});
