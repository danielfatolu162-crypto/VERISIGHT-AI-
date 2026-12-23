require("dotenv").config();

const express = require("express");
const cors = require("cors");

// Database
require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");

const app = express();

// ===================================
// Middleware
// ===================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===================================
// Routes
// ===================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "🚀 VeriSight AI Backend Running Successfully"
    });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// ===================================
// 404
// ===================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route Not Found"
    });
});

// ===================================
// Start Server
// ===================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("===================================");
    console.log("🚀 VeriSight AI Backend Started");
    console.log(`🌍 http://localhost:${PORT}`);
    console.log("===================================");
});