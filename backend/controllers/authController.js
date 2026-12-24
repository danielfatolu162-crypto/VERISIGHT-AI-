const otpGenerator = require("otp-generator");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ================= REGISTER =================
const registerUser = async (req, res) => {
    try {
        const { fullname, email, password } = req.body;

        if (!fullname || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const existingUser = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = otpGenerator.generate(6, {
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false
});

const otpExpire = new Date(Date.now() + 10 * 60 * 1000);

      const newUser = await pool.query(
    `
    INSERT INTO users
    (
        fullname,
        email,
        password,
        otp,
        otp_expire,
        is_verified
    )
    VALUES
    (
        $1,
        $2,
        $3,
        $4,
        $5,
        false
    )
    RETURNING
        id,
        fullname,
        email
    `,
    [
        fullname,
        email,
        hashedPassword,
        otp,
        otpExpire
    ]
);

await sendEmail({
    email,
    subject: "Verify Your VeriSight AI Account",
    message: `
        <div style="font-family:Arial,sans-serif;padding:20px;">
            <h2>Welcome to VeriSight AI 👋</h2>

            <p>Thank you for creating your account.</p>

            <p>Your verification code is:</p>

            <div style="
                font-size:36px;
                font-weight:bold;
                letter-spacing:8px;
                color:#1E88E5;
                margin:25px 0;
            ">
                ${otp}
            </div>

            <p>This code will expire in <strong>10 minutes</strong>.</p>

            <p>If you didn't create this account, you can safely ignore this email.</p>

            <br>

            <p>— VeriSight AI Team</p>
        </div>
    `
});
        return res.status(201).json({
            success: true,
            message: "Registration successful!",
            user: newUser.rows[0]
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};

// ================= LOGIN =================
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = result.rows[0];

        if (!user.is_verified) {
    return res.status(403).json({
        success: false,
        message: "Please verify your email before signing in."
    });
}

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                fullname: user.fullname,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Check if email was provided
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        // Find the user
        const user = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email."
            });
        }

        // Generate random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Token expires in 15 minutes
        const expireTime = new Date(Date.now() + 15 * 60 * 1000);

        // Save token to database
        await pool.query(
            `UPDATE users
             SET reset_token=$1,
                 reset_token_expire=$2
             WHERE email=$3`,
            [resetToken, expireTime, email]
        );

        // Reset link
        const resetLink = `http://127.0.0.1:5500/pages/auth/reset-password.html?token=${resetToken}`;

        // Send email
        await sendEmail({
            email,
            subject: "Reset Your VeriSight AI Password",
            message: `
                <h2>Password Reset</h2>
                <p>Click the link below to reset your password:</p>
                <a href="${resetLink}">
                    Reset Password
                </a>
                <p>This link expires in 15 minutes.</p>
            `
        });

        return res.status(200).json({
            success: true,
            message: "Password reset email sent."
        });

       } catch (error) {
        console.error("Forgot Password Error:");
        console.error(error);

               return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};

// ================= VERIFY OTP =================
const verifyOTP = async (req, res) => {

    try {

        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required."
            });
        }

        const result = await pool.query(
            `SELECT * FROM users
             WHERE email = $1
             AND otp = $2
             AND otp_expire > NOW()`,
            [email, otp]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP."
            });
        }

        await pool.query(
            `UPDATE users
             SET
                is_verified = true,
                otp = NULL,
                otp_expire = NULL
             WHERE email = $1`,
            [email]
        );

        return res.status(200).json({
            success: true,
            message: "Email verified successfully."
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });

    }

};
// ================= RESET PASSWORD =================
const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: "Token and password are required."
            });
        }
    

        // Find user with valid token
        const result = await pool.query(
            `SELECT * FROM users
             WHERE reset_token = $1
             AND reset_token_expire > NOW()`,
            [token]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired token."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            `UPDATE users
             SET password = $1,
                 reset_token = NULL,
                 reset_token_expire = NULL
             WHERE reset_token = $2`,
            [hashedPassword, token]
        );

        return res.status(200).json({
            success: true,
            message: "Password reset successful."
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};
module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword,
    verifyOTP
};