const { GoogleGenerativeAI } = require("@google/generative-ai");
const { db } = require('../config/sqlite');
const { generateQuestionHash } = require('./generatorService');

// Initialize Gemini API
// USER: Get your FREE API key from https://aistudio.google.com/
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Generates high-quality academic questions using AI (Gemini)
 * Falls back to local generation if AI is unavailable.
 */
async function generateAIQuestions(targetClass, subject, count = 5) {
    // ── CLASS 1 TO 12 OVERRIDE ──
    // All grades 1-12 are strictly hardcoded for curriculum alignment and stability.
    const hardcodedGrades = ['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10'];
    if (hardcodedGrades.includes(targetClass) || targetClass.startsWith('Class 11') || targetClass.startsWith('Class 12')) return []; 
    if (!process.env.GEMINI_API_KEY) {
        console.warn("[AI-Generator] GEMINI_API_KEY not found. Falling back to local generation.");
        const { generateQuestionsBatch } = require('./generatorService');
        return generateQuestionsBatch(targetClass, subject, count);
    }

    // Handle Mixed subjects by picking a random one from the curriculum
    let targetSubject = subject;
    if (subject === 'Mixed' || !subject) {
        const { getSubjectsForClass } = require('../config/curriculum');
        const subjects = getSubjectsForClass(targetClass);
        if (subjects.length > 0) {
            targetSubject = subjects[Math.floor(Math.random() * subjects.length)];
        } else {
            targetSubject = 'General Knowledge';
        }
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = `
            You are an elite academic content developer for "Edu Battle", a competitive learning platform.
            Your task is to generate exactly ${count} multiple-choice questions for:
            - LEVEL: ${targetClass}
            - SUBJECT: ${targetSubject}
            
            GUIDELINES:
            1. ACCURACY: Questions must be factually 100% correct and aligned with standard academic curriculums (CBSE/ICSE/Engineering standards).
            2. VARIETY: Mix conceptual, application-based, and analytical questions.
            3. DIFFICULTY: Provide a balanced set (Easy, Medium, Hard).
            4. FORMAT:
               - Exactly 4 unique options.
               - No "All of the above" or "None of the above" unless absolutely necessary for the concept.
               - Clear, concise question text.
            5. JSON OUTPUT: Return ONLY a valid JSON array of objects.
            
            OBJECT SCHEMA:
            {
                "targetClass": "${targetClass}",
                "subject": "${targetSubject}",
                "topic": "Specific Topic Name",
                "difficulty": "Easy/Medium/Hard",
                "questionText": "Question string...",
                "options": ["Opt A", "Opt B", "Opt C", "Opt D"],
                "correctAnswerIndex": 0-3
            }
            
            IMPORTANT: Return ONLY the JSON array. No preamble, no markdown code blocks.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();
        
        // Clean up markdown if AI included it
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const aiQuestions = JSON.parse(text);
        const processedQuestions = [];

        for (const q of aiQuestions) {
            // Add metadata required by our DB
            q.chapter = q.topic;
            q.subtopic = "General";
            q.questionType = "ai_generated";
            q.sourceType = "gemini_ai";
            q.hash = generateQuestionHash({
                targetClass: q.targetClass,
                subject: q.subject,
                questionText: q.questionText
            });

            // Save to DB so we don't lose these gems
            try {
                const insert = db.prepare(`
                    INSERT OR IGNORE INTO questions (
                        targetClass, subject, chapter, topic, subtopic, 
                        difficulty, questionType, questionText, options, 
                        correctAnswerIndex, conceptKey, sourceType, hash
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);

                insert.run(
                    q.targetClass, q.subject, q.chapter, q.topic, q.subtopic,
                    q.difficulty, q.questionType, q.questionText, JSON.stringify(q.options),
                    q.correctAnswerIndex, `ai_${q.topic.toLowerCase().replace(/\s+/g, '_')}`, 
                    q.sourceType, q.hash
                );
            } catch (err) {
                console.error("[AI-Generator] DB Error saving question:", err.message);
            }

            processedQuestions.push(q);
        }

        console.log(`[AI-Generator] Successfully generated ${processedQuestions.length} questions via Gemini.`);
        return processedQuestions;
    } catch (err) {
        console.error("[AI-Generator] Gemini API Error:", err.message);
        // Fallback to local
        const { generateQuestionsBatch } = require('./generatorService');
        return generateQuestionsBatch(targetClass, subject, count);
    }
}

module.exports = { generateAIQuestions };
