const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { db } = require('../config/sqlite');
const { isValidClass } = require('../config/curriculum');

const parseJson = (value, fallback = []) => {
    try {
        const parsed = JSON.parse(value || JSON.stringify(fallback));
        return Array.isArray(parsed) ? parsed : fallback;
    } catch (e) {
        return fallback;
    }
};

// Helper to format user for response
const formatUser = (user) => {
    if (!user) return null;
    return {
        id: user.id,
        _id: user.id,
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
        badges: parseJson(user.badges),
        avatar: user.avatar,
        history: parseJson(user.history),
        friends: parseJson(user.friends),
        friendRequests: parseJson(user.friendRequests),
        lastDailyPlayed: user.lastDailyPlayed || null
    };
};

// @route   POST /api/user/update-class
// @desc    Update user's selected class
// @access  Private
router.post('/update-class', auth, async (req, res) => {
    try {
        const { userClass } = req.body;
        if (!isValidClass(userClass)) {
            return res.status(400).json({ msg: 'Invalid class selected' });
        }
        
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        db.prepare('UPDATE users SET userClass = ? WHERE id = ?').run(userClass, req.user.id);

        res.json({ msg: 'Class updated', userClass });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/user/me
// @desc    Get current user profile
// @access  Private
router.get('/me', auth, async (req, res) => {
    try {
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        
        const formatted = formatUser(user);
        delete formatted.password; // Should already be excluded in query but just in case
        res.json(formatted);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/user/history
// @desc    Get current user's battle history (newest first)
// @access  Private
router.get('/history', auth, async (req, res) => {
    try {
        const user = db.prepare('SELECT history FROM users WHERE id = ?').get(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        
        const history = JSON.parse(user.history || '[]').reverse(); // newest first
        res.json(history);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/user/connect/discover
// @desc    Discover users for connect page
// @access  Private
router.get('/connect/discover', auth, async (req, res) => {
    try {
        const me = db.prepare('SELECT id, friends, friendRequests FROM users WHERE id = ?').get(req.user.id);
        if (!me) return res.status(404).json({ msg: 'User not found' });

        const friends = parseJson(me.friends).map(Number);
        const incoming = parseJson(me.friendRequests).map(r => Number(r.fromUserId));
        const requestedByMe = db.prepare('SELECT id, friendRequests FROM users WHERE id != ?').all(req.user.id)
            .filter(u => parseJson(u.friendRequests).some(r => Number(r.fromUserId) === Number(req.user.id)))
            .map(u => Number(u.id));

        const meFull = db.prepare('SELECT userClass FROM users WHERE id = ?').get(req.user.id);
        const users = db.prepare(`
            SELECT id, username, userClass, xp, level, wins, losses
            FROM users
            WHERE id != ? AND userClass = ?
            ORDER BY xp DESC
            LIMIT 250
        `).all(req.user.id, meFull.userClass);

        res.json({
            users: users.map(u => ({
                ...u,
                relation: friends.includes(Number(u.id)) ? 'friend' : (incoming.includes(Number(u.id)) ? 'incoming' : (requestedByMe.includes(Number(u.id)) ? 'outgoing' : 'none'))
            }))
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/user/connect/friends
// @desc    Get friend list
// @access  Private
router.get('/connect/friends', auth, async (req, res) => {
    try {
        const me = db.prepare('SELECT friends FROM users WHERE id = ?').get(req.user.id);
        if (!me) return res.status(404).json({ msg: 'User not found' });
        const friendIds = parseJson(me.friends).map(Number);
        if (friendIds.length === 0) return res.json({ friends: [] });

        const placeholders = friendIds.map(() => '?').join(',');
        const rows = db.prepare(`
            SELECT id, username, userClass, xp, level, wins, losses
            FROM users
            WHERE id IN (${placeholders})
        `).all(...friendIds);
        res.json({ friends: rows });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/user/connect/requests
// @desc    Get incoming friend requests
// @access  Private
router.get('/connect/requests', auth, async (req, res) => {
    try {
        const me = db.prepare('SELECT friendRequests FROM users WHERE id = ?').get(req.user.id);
        if (!me) return res.status(404).json({ msg: 'User not found' });
        const reqs = parseJson(me.friendRequests);
        if (reqs.length === 0) return res.json({ requests: [] });

        const ids = [...new Set(reqs.map(r => Number(r.fromUserId)).filter(Boolean))];
        const placeholders = ids.map(() => '?').join(',');
        const users = ids.length > 0 ? db.prepare(`
            SELECT id, username, userClass, xp, level
            FROM users
            WHERE id IN (${placeholders})
        `).all(...ids) : [];
        const byId = new Map(users.map(u => [Number(u.id), u]));

        const enriched = reqs.map(r => ({
            fromUserId: Number(r.fromUserId),
            createdAt: r.createdAt,
            user: byId.get(Number(r.fromUserId)) || null
        })).filter(r => r.user);

        res.json({ requests: enriched });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/user/connect/request
// @desc    Send friend request
// @access  Private
router.post('/connect/request', auth, async (req, res) => {
    try {
        const targetUserId = Number(req.body.targetUserId);
        if (!targetUserId) return res.status(400).json({ msg: 'targetUserId is required' });
        if (targetUserId === Number(req.user.id)) return res.status(400).json({ msg: 'You cannot send a request to yourself' });

        const me = db.prepare('SELECT id, username, friends FROM users WHERE id = ?').get(req.user.id);
        const target = db.prepare('SELECT id, friendRequests, friends FROM users WHERE id = ?').get(targetUserId);
        if (!me || !target) return res.status(404).json({ msg: 'User not found' });

        const myFriends = parseJson(me.friends).map(Number);
        if (myFriends.includes(targetUserId)) return res.status(400).json({ msg: 'Already friends' });

        const targetReqs = parseJson(target.friendRequests);
        const alreadyPending = targetReqs.some(r => Number(r.fromUserId) === Number(req.user.id));
        if (alreadyPending) return res.status(400).json({ msg: 'Friend request already sent' });

        targetReqs.push({ fromUserId: Number(req.user.id), createdAt: new Date().toISOString() });
        db.prepare('UPDATE users SET friendRequests = ? WHERE id = ?').run(JSON.stringify(targetReqs), targetUserId);

        res.json({ msg: 'Friend request sent' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/user/connect/request/respond
// @desc    Accept or reject friend request
// @access  Private
router.post('/connect/request/respond', auth, async (req, res) => {
    try {
        const fromUserId = Number(req.body.fromUserId);
        const action = String(req.body.action || '').toLowerCase();
        if (!fromUserId || !['accept', 'reject'].includes(action)) {
            return res.status(400).json({ msg: 'fromUserId and valid action are required' });
        }

        const me = db.prepare('SELECT id, friends, friendRequests FROM users WHERE id = ?').get(req.user.id);
        const fromUser = db.prepare('SELECT id, friends FROM users WHERE id = ?').get(fromUserId);
        if (!me || !fromUser) return res.status(404).json({ msg: 'User not found' });

        const incoming = parseJson(me.friendRequests);
        const exists = incoming.some(r => Number(r.fromUserId) === fromUserId);
        if (!exists) return res.status(400).json({ msg: 'No such request found' });

        const filteredIncoming = incoming.filter(r => Number(r.fromUserId) !== fromUserId);
        db.prepare('UPDATE users SET friendRequests = ? WHERE id = ?').run(JSON.stringify(filteredIncoming), req.user.id);

        if (action === 'accept') {
            const myFriends = parseJson(me.friends).map(Number);
            const theirFriends = parseJson(fromUser.friends).map(Number);
            if (!myFriends.includes(fromUserId)) myFriends.push(fromUserId);
            if (!theirFriends.includes(Number(req.user.id))) theirFriends.push(Number(req.user.id));

            db.prepare('UPDATE users SET friends = ? WHERE id = ?').run(JSON.stringify(myFriends), req.user.id);
            db.prepare('UPDATE users SET friends = ? WHERE id = ?').run(JSON.stringify(theirFriends), fromUserId);
        }

        res.json({ msg: action === 'accept' ? 'Friend request accepted' : 'Friend request rejected' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/user/change-name
// @desc    Change the authenticated user's display name (stored as username)
// @access  Private
router.post('/change-name', auth, async (req, res) => {
    try {
        const { newName } = req.body;
        if (!newName || newName.trim().length < 2) {
            return res.status(400).json({ msg: 'Name must be at least 2 characters' });
        }
        const trimmed = newName.trim();
        db.prepare('UPDATE users SET username = ? WHERE id = ?').run(trimmed, req.user.id);
        res.json({ msg: 'Name updated', username: trimmed });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Alias for backward compatibility
router.post('/change-username', auth, async (req, res) => {
    try {
        const { newUsername } = req.body;
        if (!newUsername || newUsername.trim().length < 2) {
            return res.status(400).json({ msg: 'Name must be at least 2 characters' });
        }
        const trimmed = newUsername.trim();
        db.prepare('UPDATE users SET username = ? WHERE id = ?').run(trimmed, req.user.id);
        res.json({ msg: 'Name updated', username: trimmed });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/user/change-email
// @desc    Change the authenticated user's email address
// @access  Private
router.post('/change-email', auth, async (req, res) => {
    try {
        const { newEmail, currentPassword } = req.body;
        if (!newEmail || !newEmail.includes('@')) {
            return res.status(400).json({ msg: 'Please enter a valid email address' });
        }
        if (!currentPassword) {
            return res.status(400).json({ msg: 'Current password is required to change email' });
        }

        const bcrypt = require('bcrypt');
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Current password is incorrect' });

        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(newEmail.toLowerCase().trim());
        if (existing && existing.id !== req.user.id) {
            return res.status(400).json({ msg: 'That email is already in use' });
        }

        db.prepare('UPDATE users SET email = ? WHERE id = ?').run(newEmail.toLowerCase().trim(), req.user.id);
        res.json({ msg: 'Email updated successfully', email: newEmail.toLowerCase().trim() });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/user/change-password
// @desc    Change the authenticated user's password
// @access  Private
router.post('/change-password', auth, async (req, res) => {
    try {
        const bcrypt = require('bcrypt');
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword || newPassword.length < 6) {
            return res.status(400).json({ msg: 'Passwords required and new must be ≥ 6 chars' });
        }
        
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Current password is incorrect' });
        
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(newPassword, salt);
        
        db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashed, req.user.id);
        
        res.json({ msg: 'Password updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
