const bcrypt = require("bcrypt");
const User = require("../models/userModel");

/**
 * ==========================================
 * Register User
 * POST /api/auth/register
 * ==========================================
 */
const registerUser = async (req, res) => {
    try {
        const { fullname, email, password } = req.body;

        // Validate Input
        if (!fullname || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        // Check if Email Already Exists
        const existingUser = await User.findUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already exists."
            });
        }

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create User
        const newUser = await User.createUser(
            fullname,
            email,
            hashedPassword
        );

        return res.status(201).json({
            success: true,
            message: "Account created successfully.",
            user: newUser
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};

module.exports = {
    registerUser
};