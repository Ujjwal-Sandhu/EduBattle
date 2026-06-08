const Question = require('../models/Question');
const DailyChallenge = require('../models/DailyChallenge');
const { generateQuestionHash, normalizeText } = require('./generatorService');
const {
    canonicalSubject,
    getSubtopicsForTopic,
    getTopicsForSubject,
    isValidClass,
    validateClassSubjectTopic
} = require('../config/curriculum');

function isValidQuestionShape(question) {
    return Boolean(
        question.questionText
        && Array.isArray(question.options)
        && question.options.length === 4
        && Number.isInteger(question.correctAnswerIndex)
        && question.correctAnswerIndex >= 0
        && question.correctAnswerIndex <= 3
    );
}

async function migrateExistingQuestions() {
    console.log('[Migration] Starting curriculum audit...');

    try {
        await DailyChallenge.collection.dropIndex('date_1');
    } catch (err) {
        if (err.codeName !== 'IndexNotFound') {
            console.warn('[Migration] DailyChallenge date_1 index cleanup skipped:', err.message);
        }
    }
    await DailyChallenge.syncIndexes();

    const seenHashes = new Set();
    const questions = await Question.find({}).sort({ createdAt: 1 });
    const stats = {
        scanned: questions.length,
        normalized: 0,
        removedInvalid: 0,
        removedDuplicate: 0
    };

    for (const question of questions) {
        if (!isValidQuestionShape(question) || !isValidClass(question.targetClass)) {
            await Question.deleteOne({ _id: question._id });
            stats.removedInvalid += 1;
            continue;
        }

        question.subject = canonicalSubject(question.subject);

        const validation = validateClassSubjectTopic({
            targetClass: question.targetClass,
            subject: question.subject,
            topic: question.topic,
            allowMixedSubject: false
        });

        if (!validation.valid) {
            await Question.deleteOne({ _id: question._id });
            stats.removedInvalid += 1;
            continue;
        }

        const topics = getTopicsForSubject(question.targetClass, question.subject);
        const subtopics = getSubtopicsForTopic(question.topic);
        question.chapter = question.chapter && topics.includes(question.chapter) ? question.chapter : question.topic;
        question.subtopic = question.subtopic && subtopics.includes(question.subtopic) ? question.subtopic : subtopics[0];
        question.questionType = question.questionType || 'mcq';
        question.sourceType = question.sourceType || 'generated';
        question.qualityScore = question.qualityScore || 2;
        question.conceptKey = `${normalizeText(question.targetClass)}_${normalizeText(question.subject)}_${normalizeText(question.topic)}_${normalizeText(question.subtopic)}`;
        question.hash = generateQuestionHash({
            targetClass: question.targetClass,
            subject: question.subject,
            questionText: question.questionText
        });

        if (seenHashes.has(question.hash)) {
            await Question.deleteOne({ _id: question._id });
            stats.removedDuplicate += 1;
            continue;
        }
        seenHashes.add(question.hash);

        try {
            await question.save();
            stats.normalized += 1;
        } catch (err) {
            if (err.code === 11000) {
                await Question.deleteOne({ _id: question._id });
                stats.removedDuplicate += 1;
            } else {
                console.error(`[Migration] Failed to save question ${question._id}:`, err.message);
            }
        }
    }

    console.log(`[Migration] Finished. Scanned=${stats.scanned}, normalized=${stats.normalized}, invalidRemoved=${stats.removedInvalid}, duplicateRemoved=${stats.removedDuplicate}`);
}

module.exports = { migrateExistingQuestions };
