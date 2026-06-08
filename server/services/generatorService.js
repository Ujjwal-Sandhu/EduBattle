const { db } = require('../config/sqlite');
const crypto = require('crypto');
const {
    getCurriculumUnits,
    getSubjectsForClass,
    validateClassSubjectTopic
} = require('../config/curriculum');

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const QUESTION_TYPES = ['conceptual', 'application', 'mcq', 'assertion_reason', 'exam_pattern', 'numerical'];

function normalizeText(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();
}

function generateHash(text) {
    return crypto.createHash('md5').update(normalizeText(text)).digest('hex');
}

function generateQuestionHash({ targetClass, subject, questionText }) {
    return generateHash(`${targetClass}|${subject}|${questionText}`);
}

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function uniqueOptions(answer, distractors) {
    const options = [answer, ...distractors].filter(Boolean);
    let pad = 1;
    while (new Set(options).size < 4) {
        options.push(`None of these ${pad}`);
        pad += 1;
    }
    return shuffle([...new Set(options)].slice(0, 4));
}

function conceptKeyFor({ targetClass, subject, topic, subtopic, difficulty, variant }) {
    return [
        normalizeText(targetClass),
        normalizeText(subject),
        normalizeText(topic),
        normalizeText(subtopic),
        normalizeText(difficulty),
        `v${variant}`
    ].join('_');
}

const STEMS = {
    conceptual: [
        'Which statement is most accurate about',
        'Choose the correct conceptual interpretation of',
        'Which option correctly describes'
    ],
    application: [
        'A student is solving a question on',
        'In an exam problem based on',
        'While applying the concept of'
    ],
    mcq: [
        'Identify the correct match for',
        'Which option is most suitable for',
        'Select the best fit for'
    ],
    assertion_reason: [
        'Assertion and Reason based on',
        'Evaluate the following assertion-reason for',
        'For the concept'
    ],
    exam_pattern: [
        'What should be checked first in a board-style question on',
        'In a typical competitive question involving',
        'Which exam strategy is best for'
    ],
    numerical: [
        'Before calculating an answer in',
        'For a numerical question from',
        'What is the correct first calculation step in'
    ]
};

function subjectTrack(subject) {
    const s = normalizeText(subject);
    if (s.includes('math')) return 'math';
    if (s.includes('physics')) return 'physics';
    if (s.includes('chem')) return 'chemistry';
    if (s.includes('biology')) return 'biology';
    if (s.includes('history')) return 'history';
    if (s.includes('geography')) return 'geography';
    if (s.includes('politicalscience') || s.includes('civics')) return 'polity';
    if (s.includes('economics')) return 'economics';
    if (s.includes('english')) return 'english';
    if (
        s.includes('computer') ||
        s.includes('informatics') ||
        s.includes('programming') ||
        s.includes('dbms') ||
        s.includes('algorithm') ||
        s.includes('network') ||
        s.includes('operatingsystems') ||
        s.includes('internetofthings') ||
        s.includes('cybersecurity') ||
        s.includes('cloudcomputing') ||
        s.includes('machinelearning') ||
        s.includes('deeplearning') ||
        s.includes('artificialintelligence')
    ) return 'cs';
    return 'general';
}

function buildAcademicBlueprint({ unit, difficulty, variant, type }) {
    const { subject, topic, subtopic } = unit;
    const track = subjectTrack(subject);
    const lead = STEMS[type][variant % STEMS[type].length];
    const levelTag = difficulty === 'Easy' ? 'Foundation' : (difficulty === 'Medium' ? 'Practice' : 'Advanced');

    const unitLabel = normalizeText(topic) === normalizeText(subtopic) ? subtopic : `${subtopic} under ${topic}`;

    const common = {
        questionText: `${levelTag}: ${lead} ${unitLabel}?`,
        answer: `It is directly connected to the core idea of ${topic}`,
        distractors: [
            `It is not relevant to ${topic}`,
            `It belongs to an unrelated chapter`,
            `It is memorized without concept`
        ]
    };

    const byTrack = {
        math: {
            answer: 'Translate the statement into mathematical form, then apply the valid rule step by step',
            distractors: [
                'Pick the longest option and estimate without steps',
                'Ignore constraints and simplify randomly',
                'Use a formula from an unrelated chapter'
            ]
        },
        physics: {
            answer: 'Identify known quantities with SI units and apply the governing physical law',
            distractors: [
                'Substitute numbers first without selecting a law',
                'Ignore units because they do not affect the result',
                'Use a chemistry rule for physical systems'
            ]
        },
        chemistry: {
            answer: 'Use the correct chemical principle and verify balancing, conditions, or trends',
            distractors: [
                'Assume all reactions follow the same pattern',
                'Skip balancing and focus only on names',
                'Treat physical and chemical change as identical'
            ]
        },
        biology: {
            answer: 'Relate structure, process, and function using accurate biological terminology',
            distractors: [
                'Treat all organisms as functionally identical',
                'Ignore levels of organization and context',
                'Replace mechanism with memorized keywords only'
            ]
        },
        history: {
            answer: 'Place the event in timeline context and link causes with consequences',
            distractors: [
                'Judge the event without chronology',
                'Mix unrelated regions and periods',
                'Use modern assumptions without source context'
            ]
        },
        geography: {
            answer: 'Connect location, physical features, and human activity with evidence',
            distractors: [
                'Assume all regions have identical climate and resources',
                'Ignore map-based context',
                'Explain outcomes without geographic factors'
            ]
        },
        polity: {
            answer: 'Apply constitutional principles and institution-level roles correctly',
            distractors: [
                'Treat all institutions as having the same powers',
                'Ignore constitutional limits',
                'Confuse rights with directive principles'
            ]
        },
        economics: {
            answer: 'Use demand-supply or macroeconomic logic with correct assumptions',
            distractors: [
                'Assume price changes never affect demand',
                'Mix micro and macro terms without context',
                'Ignore data trends while concluding'
            ]
        },
        english: {
            answer: 'Use contextual meaning, grammar rules, and author intent for inference',
            distractors: [
                'Choose based only on difficult vocabulary',
                'Ignore tense and sentence structure',
                'Assume tone without textual evidence'
            ]
        },
        cs: {
            answer: 'Pick the algorithmic or systems approach that first ensures correctness, then optimizes constraints',
            distractors: [
                'Optimize before checking correctness',
                'Ignore time-space trade-offs completely',
                'Use syntax from another language without logic'
            ]
        },
        general: common
    };

    const selected = byTrack[track] || common;

    if (type === 'assertion_reason') {
        return {
            questionText: `${levelTag}: Assertion: ${subtopic} is significant in ${topic}. Reason: Correct understanding improves solution quality. Choose the correct option.`,
            answer: 'Both assertion and reason are true, and reason correctly explains assertion',
            distractors: [
                'Both assertion and reason are true, but reason is not the correct explanation',
                'Assertion is true, but reason is false',
                'Assertion is false, but reason is true'
            ]
        };
    }

    return {
        questionText: selected.questionText || common.questionText,
        answer: selected.answer,
        distractors: selected.distractors
    };
}

function buildQuestionBlueprint({ unit, difficulty, variant }) {
    const { topic, subtopic } = unit;
    const type = QUESTION_TYPES[variant % QUESTION_TYPES.length];
    const selected = buildAcademicBlueprint({ unit, difficulty, variant, type });
    const difficultyPrefix = {
        Easy: 'Easy',
        Medium: 'Medium',
        Hard: 'Hard'
    }[difficulty];

    return {
        questionType: type,
        questionText: `${difficultyPrefix}: ${selected.questionText} [${topic} | ${subtopic} | Set ${variant + 1}]`,
        answer: selected.answer,
        distractors: selected.distractors
    };
}

function buildQuestion({ unit, difficulty, variant }) {
    const blueprint = buildQuestionBlueprint({ unit, difficulty, variant });
    const options = uniqueOptions(blueprint.answer, blueprint.distractors);

    const question = {
        targetClass: unit.targetClass,
        subject: unit.subject,
        chapter: unit.chapter,
        topic: unit.topic,
        subtopic: unit.subtopic,
        difficulty,
        questionType: blueprint.questionType,
        questionText: blueprint.questionText,
        options,
        correctAnswerIndex: options.indexOf(blueprint.answer),
        conceptKey: conceptKeyFor({ ...unit, difficulty, variant: Math.floor(variant / 2) }),
        sourceType: variant % 5 === 0 ? 'teacher_style' : (variant % 3 === 0 ? 'exam_pattern' : 'generated'),
        qualityScore: 3,
        hash: generateQuestionHash({
            targetClass: unit.targetClass,
            subject: unit.subject,
            questionText: blueprint.questionText
        })
    };

    return question;
}

function validateGenerationScope(targetClass, subject = null) {
    return validateClassSubjectTopic({
        targetClass,
        subject: subject || null,
        allowMixedSubject: !subject
    });
}

async function insertQuestions(batch, label) {
    if (batch.length === 0) return 0;

    try {
        const insert = db.prepare(`
            INSERT OR IGNORE INTO questions (
                targetClass, subject, chapter, topic, subtopic, 
                difficulty, questionType, questionText, options, 
                correctAnswerIndex, conceptKey, sourceType, hash
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        let inserted = 0;
        const insertMany = db.transaction((qs) => {
            for (const q of qs) {
                const info = insert.run(
                    q.targetClass, q.subject, q.chapter, q.topic, q.subtopic,
                    q.difficulty, q.questionType, q.questionText, JSON.stringify(q.options),
                    q.correctAnswerIndex, q.conceptKey, q.sourceType, q.hash
                );
                inserted += info.changes;
            }
        });

        insertMany(batch);
        if (inserted > 0) console.log(`[Generator] Inserted ${inserted} non-duplicate questions for ${label}.`);
        return inserted;
    } catch (err) {
        console.error('[Generator] Insert error:', err.message);
        return 0;
    }
}

async function ensureQuestionCoverage(targetClass, subject = null, minimumPerDifficulty = 6) {
    const hardcodedGrades = ['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10'];
    if (hardcodedGrades.includes(targetClass) || targetClass.startsWith('Class 11') || targetClass.startsWith('Class 12')) return 0; // Strictly hardcoded now
    const validation = validateGenerationScope(targetClass, subject);
    if (!validation.valid) {
        console.warn(`[Generator] Coverage skipped: ${targetClass} | ${subject || 'Mixed'} - ${validation.reason}`);
        return 0;
    }

    const units = getCurriculumUnits(validation.targetClass, validation.subject);
    const batch = [];

    for (const unit of units) {
        for (const difficulty of DIFFICULTIES) {
            const result = db.prepare(`
                SELECT COUNT(*) as count FROM questions 
                WHERE targetClass = ? AND subject = ? AND topic = ? AND subtopic = ? AND difficulty = ?
            `).get(unit.targetClass, unit.subject, unit.topic, unit.subtopic, difficulty);
            
            const existing = result ? result.count : 0;

            for (let variant = existing; variant < minimumPerDifficulty; variant++) {
                batch.push(buildQuestion({ unit, difficulty, variant }));
            }
        }
    }

    return insertQuestions(batch, `${validation.targetClass} | ${validation.subject || 'Mixed'} coverage`);
}

async function generateQuestions(targetClass, subject, count = 100) {
    const hardcodedGrades = ['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10'];
    if (hardcodedGrades.includes(targetClass) || targetClass.startsWith('Class 11') || targetClass.startsWith('Class 12')) return 0; // Strictly hardcoded now
    const validation = validateGenerationScope(targetClass, subject);
    if (!validation.valid) {
        console.warn(`[Generator] Skipped invalid request: ${targetClass} | ${subject || 'Mixed'} - ${validation.reason}`);
        return 0;
    }

    const units = shuffle(getCurriculumUnits(validation.targetClass, validation.subject));
    const batch = [];
    let cursor = 0;

    while (batch.length < count && units.length > 0) {
        const unit = units[cursor % units.length];
        const difficulty = DIFFICULTIES[cursor % DIFFICULTIES.length];
        const variant = Math.floor(cursor / units.length) + batch.length;
        batch.push(buildQuestion({ unit, difficulty, variant }));
        cursor += 1;
    }

    return insertQuestions(batch, `${validation.targetClass} | ${validation.subject || 'Mixed'} expansion`);
}

async function checkAndExpandDB() {
    const minimumPerSubject = 900;

    for (const targetClass of [
        'Nursery',
        'LKG',
        'UKG',
        // Grades 1-12 are now hardcoded and bypassed
        /*
        'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7',
        'Class 8', 'Class 9', 'Class 10',
        'Class 11 (Science)', 'Class 11 (Commerce)', 'Class 11 (Humanities)',
        'Class 12 (Science)', 'Class 12 (Commerce)', 'Class 12 (Humanities)',
        */
        'BTech CSE'
    ]) {
        for (const subject of getSubjectsForClass(targetClass)) {
            await ensureQuestionCoverage(targetClass, subject, 12);
            
            const result = db.prepare('SELECT COUNT(*) as count FROM questions WHERE targetClass = ? AND subject = ?').get(targetClass, subject);
            const subjectCount = result ? result.count : 0;
            
            if (subjectCount < minimumPerSubject) {
                await generateQuestions(targetClass, subject, minimumPerSubject - subjectCount);
            }
        }
    }
}

async function generateQuestionsBatch(targetClass, subject, count = 10) {
    const validation = validateGenerationScope(targetClass, subject);
    if (!validation.valid) return [];

    const units = shuffle(getCurriculumUnits(validation.targetClass, validation.subject));
    const batch = [];
    let cursor = 0;

    while (batch.length < count && units.length > 0) {
        const unit = units[cursor % units.length];
        const difficulty = DIFFICULTIES[cursor % DIFFICULTIES.length];
        const variant = Math.floor(cursor / units.length) + batch.length;
        batch.push(buildQuestion({ unit, difficulty, variant }));
        cursor += 1;
    }
    return batch;
}

module.exports = {
    DIFFICULTIES,
    generateQuestions,
    generateQuestionsBatch,
    ensureQuestionCoverage,
    checkAndExpandDB,
    normalizeText,
    generateHash,
    generateQuestionHash
};
