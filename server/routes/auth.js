const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db } = require('../config/sqlite');

const JWT_SECRET = process.env.JWT_SECRET || 'edu_battle_super_secret_key_123';

// Helper to format user for response
const formatUser = (user) => {
    return {
        id: user.id,
        _id: user.id, // For frontend compatibility
        username: user.username,
        email: user.email,
        xp: user.xp,
        level: user.level,
        userClass: user.userClass,
        streak: user.streak,
        highestStreak: user.highestStreak,
        totalMatches: user.totalMatches,
        wins: user.wins,
        losses: user.losses,
        badges: JSON.parse(user.badges || '[]'),
        avatar: user.avatar
    };
};

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, userClass } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ msg: 'Please enter all fields' });
        }

        // Check for existing user by email only
        const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
        if (existingUser) {
            return res.status(400).json({ msg: 'An account with this email already exists' });
        }

        // Check for existing username (SQLite has UNIQUE constraint on username)
        const existingUsername = db.prepare('SELECT * FROM users WHERE username = ?').get(name.trim());
        if (existingUsername) {
            return res.status(400).json({ msg: 'This username is already taken. Please try another.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const info = db.prepare(`
            INSERT INTO users (username, email, password, userClass)
            VALUES (?, ?, ?, ?)
        `).run(name.trim(), email.toLowerCase().trim(), passwordHash, userClass || null);

        const savedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);

        // Create JWT
        const token = jwt.sign({ id: savedUser.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token,
            user: formatUser(savedUser)
        });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ msg: 'Server Error: ' + error.message });
    }
});

// @route   POST /api/auth/login
// @desc    Login user (email only)
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { identifier, password } = req.body;

        // Validation
        if (!identifier || !password) {
            return res.status(400).json({ msg: 'Please enter all fields' });
        }

        // Look up by email only
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(identifier.toLowerCase().trim());
        if (!user) {
            return res.status(400).json({ msg: 'No account found with that email' });
        }

        // Validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Incorrect password' });
        }

        // Update last login timestamp only — streak is handled by gameplay in gameEngine.js
        const now = new Date().toISOString();
        db.prepare('UPDATE users SET lastLogin = ? WHERE id = ?').run(now, user.id);

        // Get updated user
        const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);

        // Create JWT
        const token = jwt.sign({ id: updatedUser.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token,
            user: formatUser(updatedUser)
        });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ msg: 'Server Error: ' + error.message });
    }
});

module.exports = router;
