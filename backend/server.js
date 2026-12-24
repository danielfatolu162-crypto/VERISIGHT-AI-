require("./config/db");
require("dotenv").config();

require("./utils/sendEmail");

const express = require("express");
const cors = require("cors");

// Import Routes
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
    res.send("🚀 VeriSight AI Backend is Running...");
});

// Auth Routes
app.use("/api/auth", authRoutes);

// Server
const PORT = process.env.PORT || 5000;

app.get("/test-email", (req, res) => {
    res.json({
        email: process.env.EMAIL_USER,
        passLength: process.env.EMAIL_PASS
            ? process.env.EMAIL_PASS.length
            : 0
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});