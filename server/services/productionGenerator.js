const SYLLABUS = require('../config/syllabus');
const crypto = require('crypto');

/**
 * PRODUCTION-LEVEL QUESTION GENERATOR
 * Generates massive academic question banks using combinatorial templates.
 */

class ProductionGenerator {
    constructor() {
        this.usedHashes = new Set();
    }

    generateHash(text) {
        return crypto.createHash('md5').update(text.toLowerCase().trim()).digest('hex');
    }

    getRandomItem(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /**
     * Main Generation Logic
     */
    async generateBank() {
        console.log('[ProductionGen] Starting massive academic generation...');
        const allQuestions = [];

        for (const [cls, subjects] of Object.entries(SYLLABUS)) {
            for (const [subject, chapters] of Object.entries(subjects)) {
                console.log(`[ProductionGen] Processing ${cls} | ${subject}...`);
                
                // Generate ~400-500 questions per subject to hit targets
                for (const [chapter, topics] of Object.entries(chapters)) {
                    for (const [topic, subtopics] of Object.entries(topics)) {
                        for (const subtopic of subtopics) {
                            const qs = this.generateVariations(cls, subject, chapter, topic, subtopic);
                            allQuestions.push(...qs);
                        }
                    }
                }
            }
        }

        console.log(`[ProductionGen] Generated ${allQuestions.length} unique academic questions.`);
        return allQuestions;
    }

    generateVariations(cls, subject, chapter, topic, subtopic) {
        const variations = [];
        const conceptKey = `${cls}_${subject}_${chapter}_${topic}_${subtopic}`.toLowerCase().replace(/\s+/g, '_');

        // Template Types
        const templates = [
            {
                type: 'conceptual',
                getPrompt: (s) => `In the context of ${chapter}, which of the following best defines '${s}'?`,
                getOptions: (s) => [s, `A sub-process of ${topic}`, `An invalid ${chapter} element`, `A generic ${subject} property`],
                diff: 'Easy'
            },
            {
                type: 'application',
                getPrompt: (s) => `When applying principles of ${topic}, how is '${s}' typically utilized?`,
                getOptions: (s) => [`To solve complex ${topic} problems`, `As a secondary ${chapter} tool`, `To replace ${topic} basics`, `Only in ${cls} theory`],
                diff: 'Medium'
            },
            {
                type: 'exam_pattern',
                getPrompt: (s) => `A student is studying ${chapter}. They encounter '${s}'. What is the primary characteristic they should note?`,
                getOptions: (s) => [`It is a core element of ${topic}`, `It is deprecated in ${cls}`, `It is exclusive to ${subject}`, `It has no impact on ${chapter}`],
                diff: 'Hard'
            },
            {
                type: 'assertion_reason',
                getPrompt: (s) => `Assertion: ${s} is critical to ${topic}.\nReason: Without ${s}, ${chapter} cannot be fully implemented.`,
                getOptions: (s) => ["Both A and R are true and R is correct explanation", "Both true but R is not explanation", "A is true, R is false", "Both are false"],
                diff: 'Hard'
            }
        ];

        // Generate multiple variations per subtopic
        for (let i = 0; i < 3; i++) {
            const template = templates[i % templates.length];
            const prompt = template.getPrompt(subtopic);
            const hash = this.generateHash(prompt);

            if (this.usedHashes.has(hash)) continue;
            this.usedHashes.add(hash);

            const options = template.getOptions(subtopic);
            const correct = options[0];
            const shuffled = this.shuffle([...options]);

            variations.push({
                targetClass: cls,
                subject,
                chapter,
                topic,
                subtopic,
                difficulty: template.diff,
                questionType: template.type,
                questionText: prompt,
                options: shuffled,
                correctAnswerIndex: shuffled.indexOf(correct),
                conceptKey,
                sourceType: 'generated',
                hash
            });
        }

        return variations;
    }

    shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
}

module.exports = new ProductionGenerator();
