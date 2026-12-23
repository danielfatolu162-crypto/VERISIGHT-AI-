const express = require("express");

const router = express.Router();

// Import Controller
const {
    registerUser,
} = require("../controllers/authController");

/*
==========================================
Authentication Routes
==========================================
*/

// Register User
router.post("/register", registerUser);

module.exports = router;