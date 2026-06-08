const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        default: 'default-avatar.png'
    },
    xp: {
        type: Number,
        default: 0
    },
    level: {
        type: Number,
        default: 1
    },
    wins: {
        type: Number,
        default: 0
    },
    losses: {
        type: Number,
        default: 0
    },
    totalMatches: {
        type: Number,
        default: 0
    },
    streak: {
        type: Number,
        default: 0
    },
    highestStreak: {
        type: Number,
        default: 0
    },
    lastLogin: {
        type: Date,
        default: Date.now
    },
    lastActiveDate: {
        type: Date,
        default: null
    },
    lastDailyChallengeDate: {
        type: Date,
        default: null
    },
    userClass: {
        type: String,
        default: null
    },
    history: {
        type: Array,
        default: []
    },
    badges: {
        type: Array,
        default: []
    },
    seenQuestions: {
        type: [mongoose.Schema.Types.ObjectId],
        default: []
    },
    seenConcepts: {
        type: [String],
        default: []
    },
    seenTopics: {
        type: [String],
        default: []
    },
    recentTopics: {
        type: [String],
        default: []
    },
    speedAnswersCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
