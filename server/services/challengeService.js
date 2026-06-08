const { db } = require('../config/sqlite');
const { getSubjectsForClass, getTopicsForClass, isValidClass } = require('../config/curriculum');
const { ensureQuestionCoverage } = require('./generatorService');

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function getDailyChallengeSampleQuestions(targetClass) {
    const normalizedClass = targetClass || 'Class 1';
    return [
        {
            targetClass: normalizedClass,
            subject: 'Mathematics',
            chapter: 'Numbers',
            topic: 'Counting',
            subtopic: 'Number order',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'What number comes after 4?',
            options: ['3', '5', '6', '2'],
            correctAnswerIndex: 1,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-counting-1`, 
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'English',
            chapter: 'Words',
            topic: 'Vocabulary',
            subtopic: 'Colors',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'Which word is the name of a color?',
            options: ['red', 'run', 'book', 'cat'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-vocab-1`, 
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'Environmental Studies',
            chapter: 'Plants',
            topic: 'Needs of plants',
            subtopic: 'Growth',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'What do plants need to grow?',
            options: ['Water', 'Shoes', 'Candy', 'Television'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-plants-1`, 
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'General Science',
            chapter: 'Animals',
            topic: 'Animal sounds',
            subtopic: 'Farm animals',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'Which animal says “moo”?',
            options: ['Cow', 'Dog', 'Cat', 'Bird'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-animals-1`, 
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'Mathematics',
            chapter: 'Addition',
            topic: 'Basic arithmetic',
            subtopic: 'Add numbers',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'What is 2 + 3?',
            options: ['5', '4', '6', '2'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-addition-1`, 
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'Mathematics',
            chapter: 'Shapes',
            topic: 'Geometry',
            subtopic: 'Polygons',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'Which shape has three sides?',
            options: ['Triangle', 'Square', 'Circle', 'Rectangle'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-shapes-1`,
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'English',
            chapter: 'Reading',
            topic: 'Classification',
            subtopic: 'Food groups',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'Which one is a fruit?',
            options: ['Apple', 'Carrot', 'Bread', 'Cheese'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-vocab-2`,
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'General Science',
            chapter: 'Sun and Sky',
            topic: 'Sunlight',
            subtopic: 'Natural energy',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'The sun gives us what?',
            options: ['Light', 'Pillows', 'Shoes', 'Sugar'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-sunlight-1`, 
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'Mathematics',
            chapter: 'Counting',
            topic: 'Numbers',
            subtopic: 'Counting',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'How many legs does a spider have?',
            options: ['8', '6', '4', '2'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-spider-1`,
            sourceType: 'sample'
        },
        {
            targetClass: normalizedClass,
            subject: 'English',
            chapter: 'Days',
            topic: 'Calendar',
            subtopic: 'Weekdays',
            difficulty: 'Easy',
            questionType: 'mcq',
            questionText: 'Which one is a day of the week?',
            options: ['Monday', 'Red', 'Jump', 'Apple'],
            correctAnswerIndex: 0,
            conceptKey: `${normalizedClass.replace(/\s+/g, '-').toLowerCase()}-days-1`,
            sourceType: 'sample'
        }
    ];
}

async function sampleDailyQuestions(targetClass, difficulty = null) {
    const questions = [];
    const subjects = getSubjectsForClass(targetClass);
    const placeholders = subjects.map(() => '?').join(',');

    for (const topic of shuffle(getTopicsForClass(targetClass))) {
        if (questions.length >= 10) break;
        
        let query = `SELECT * FROM questions WHERE targetClass = ? AND subject IN (${placeholders}) AND topic = ?`;
        let params = [targetClass, ...subjects, topic];
        
        if (difficulty) {
            query += ' AND difficulty = ?';
            params.push(difficulty);
        }
        
        query += ' ORDER BY RANDOM() LIMIT 1';
        
        const question = db.prepare(query).get(...params);
        if (question) {
            question.options = JSON.parse(question.options);
            questions.push(question);
        }
    }

    return questions;
}

async function getOrCreateDailyChallenge(targetClass) {
    if (!isValidClass(targetClass)) {
        throw new Error('Invalid class selected for daily challenge');
    }

    const today = new Date().toISOString().split('T')[0];
    let challenge = db.prepare('SELECT * FROM daily_challenges WHERE date = ? AND targetClass = ?').get(today, targetClass);

    if (challenge) {
        // Hydrate questions
        const questionIds = JSON.parse(challenge.questions);
        const placeholders = questionIds.map(() => '?').join(',');
        const questions = db.prepare(`SELECT * FROM questions WHERE id IN (${placeholders})`).all(...questionIds);
        
        // Ensure they are in the same order and options are parsed
        const orderedQuestions = questionIds.map(id => {
            const q = questions.find(q => q.id === id);
            if (q) q.options = JSON.parse(q.options);
            return q;
        }).filter(Boolean);

        return {
            ...challenge,
            questions: orderedQuestions,
            subjects: JSON.parse(challenge.subjects),
            topics: JSON.parse(challenge.topics)
        };
    }

    if (!challenge) {
        console.log(`[DailyChallenge] Generating new ${targetClass} challenge for ${today}...`);

        await ensureQuestionCoverage(targetClass, null);

        let questions = await sampleDailyQuestions(targetClass, 'Hard');
        if (questions.length < 10) {
            const extra = await sampleDailyQuestions(targetClass);
            const seen = new Set(questions.map(q => q.id));
            questions.push(...extra.filter(q => !seen.has(q.id)).slice(0, 10 - questions.length));
        }

        if (questions.length < 10) {
            const fallback = getDailyChallengeSampleQuestions(targetClass);
            const seenText = new Set(questions.map(q => q.questionText));
            questions.push(...fallback.filter(q => !seenText.has(q.questionText)).slice(0, 10 - questions.length));
        }

        if (questions.length === 0) {
            throw new Error(`No valid daily challenge questions available for ${targetClass}`);
        }

        questions = questions.slice(0, 10);
        const persisted = questions.every(q => q && q.id);
        const subjects = getSubjectsForClass(targetClass);
        const topics = getTopicsForClass(targetClass);

        if (persisted) {
            const questionIds = questions.map(q => q.id);
            db.prepare(`
                INSERT INTO daily_challenges (date, targetClass, subjects, topics, questions)
                VALUES (?, ?, ?, ?, ?)
            `).run(
                today,
                targetClass,
                JSON.stringify(subjects),
                JSON.stringify(topics),
                JSON.stringify(questionIds)
            );
            return getOrCreateDailyChallenge(targetClass);
        }

        return {
            date: today,
            targetClass,
            subjects,
            topics,
            questions
        };
    }
}

module.exports = { getOrCreateDailyChallenge };
