const express = require('express');
const router = express.Router();
const { db } = require('../config/sqlite');

// @route   GET /api/game/leaderboard
// @desc    Get top players by XP or wins
// @access  Public
let leaderboardCache = {
    data: null,
    lastFetched: 0
};

// @route   GET /api/game/leaderboard
// @desc    Get top 50 players by XP
// @access  Public
router.get('/leaderboard', async (req, res) => {
    const now = Date.now();
    if (leaderboardCache.data && (now - leaderboardCache.lastFetched < 30000)) {
        return res.json(leaderboardCache.data);
    }

    try {
        const targetClass = req.query.targetClass;
        let leaderboard;
        
        if (targetClass) {
            leaderboard = db.prepare(`
                SELECT id, id as _id, username, xp, level, avatar, wins, totalMatches 
                FROM users 
                WHERE xp > 0 AND userClass = ?
                ORDER BY xp DESC 
                LIMIT 50
            `).all(targetClass);
        } else {
            leaderboard = db.prepare(`
                SELECT id, id as _id, username, xp, level, avatar, wins, totalMatches 
                FROM users 
                WHERE xp > 0 
                ORDER BY xp DESC 
                LIMIT 50
            `).all();
        }
        
        // Cache bypass if filtering by class for now to keep it simple, or we can just not cache it.
        // Returning directly.
        res.json(leaderboard);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

const { getOrCreateDailyChallenge } = require('../services/challengeService');

// @route   GET /api/game/daily-challenge
// @desc    Get synchronized daily challenge
// @access  Private
router.get('/daily-challenge', async (req, res) => {
    try {
        const targetClass = req.query.targetClass || req.query.class;
        const challenge = await getOrCreateDailyChallenge(targetClass);
        res.json(challenge);
    } catch (err) {
        console.error(err.message);
        res.status(400).send(err.message);
    }
});

module.exports = router;
