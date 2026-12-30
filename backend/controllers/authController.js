
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { generateToken, verifyToken } = require('../utils/auth');
const User = require('../models/User');

// LOGIN USER
exports.login = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const email = req.body.email.trim().toLowerCase();
        const { password } = req.body;

        console.log("Login attempt:", email);

        const user = await User.findOne({ email });

        if (!user) {
            console.log("User not found:", email);

            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Invalid credentials' }]
            });
        }

        console.log("User found:", true);

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password match:", isMatch);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Invalid credentials' }]
            });
        }

        const token = generateToken(user.id, user.isAdmin);

        console.log("Login successful:", email);

        return res.status(200).json({
            success: true,
            data: {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    isAdmin: user.isAdmin
                }
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};


// CHANGE PASSWORD
exports.changePassword = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const email = req.body.email.trim().toLowerCase();
        const { password, newPassword } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Invalid credentials' }]
            });
        }

        const oldPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!oldPassword) {
            return res.status(400).json({
                success: false,
                errors: [{ msg: 'Invalid credentials' }]
            });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        await user.save();

        return res.status(200).json({
            success: true,
            msg: 'Password changed successfully'
        });

    } catch (error) {
        console.error("Change password error:", error.message);

        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};


// VERIFY SESSION
exports.verifySession = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { token } = req.body;
        const decoded = verifyToken(token);

        if (decoded) {
            return res.status(200).json({
                success: true,
                data: decoded
            });
        }

        return res.status(400).json({
            success: false,
            message: 'Invalid token'
        });

    } catch (error) {
        console.error("Session verification error:", error.message);

        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
