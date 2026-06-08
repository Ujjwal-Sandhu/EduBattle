const mongoose = require('mongoose');

const dailyChallengeSchema = new mongoose.Schema({
    date: {
        type: String, // Format: YYYY-MM-DD
        required: true
    },
    targetClass: {
        type: String,
        required: true
    },
    subjects: {
        type: [String],
        default: []
    },
    topics: {
        type: [String],
        default: []
    },
    questions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question'
    }],
    rewardXP: {
        type: Number,
        default: 50
    },
    perfectBonusXP: {
        type: Number,
        default: 50
    }
}, { timestamps: true });

dailyChallengeSchema.index({ date: 1, targetClass: 1 }, { unique: true });

module.exports = mongoose.model('DailyChallenge', dailyChallengeSchema);
