const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    targetClass: { type: String, required: true },
    subject: { type: String, required: true },
    chapter: { type: String, default: 'General' },
    topic: { type: String, default: 'General' },
    subtopic: { type: String, required: true, default: 'Core Concepts' },
    difficulty: { type: String, required: true },
    questionType: {
        type: String,
        enum: ['conceptual', 'application', 'mcq', 'assertion_reason', 'numerical', 'exam_pattern'],
        default: 'mcq'
    },
    questionText: { type: String, required: true },
    options: {
        type: [String],
        required: true,
        validate: [arrayLimit, '{PATH} must have exactly 4 items']
    },
    correctAnswerIndex: { type: Number, required: true, min: 0, max: 3 },
    conceptKey: { type: String, required: true, index: true },
    sourceType: {
        type: String,
        enum: ['generated', 'seed', 'ncert_style', 'pyq_style', 'teacher_style'],
        default: 'generated'
    },
    qualityScore: { type: Number, default: 1, min: 0, max: 5 },
    hash: { type: String, required: true, unique: true, index: true }
}, { timestamps: true });

function arrayLimit(val) {
    return val.length === 4;
}

questionSchema.index({ targetClass: 1, subject: 1, topic: 1, subtopic: 1, difficulty: 1 });
questionSchema.index({ targetClass: 1, subject: 1, difficulty: 1, topic: 1 });
questionSchema.index({ targetClass: 1, difficulty: 1 });
questionSchema.index({ conceptKey: 1, targetClass: 1, subject: 1 });

module.exports = mongoose.model('Question', questionSchema);
