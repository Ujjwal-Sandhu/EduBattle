require('dotenv').config();
const { generateAIQuestions } = require('./server/services/aiGenerator');

async function test() {
    console.log("Testing AI Question Generation...");
    try {
        const questions = await generateAIQuestions("Class 10", "Science", 2);
        console.log("SUCCESS! Generated Questions:");
        console.log(JSON.stringify(questions, null, 2));
        process.exit(0);
    } catch (err) {
        console.error("FAILED to generate AI questions:", err.message);
        process.exit(1);
    }
}

test();
