require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function list() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // There isn't a direct listModels in the simple SDK usually, but let's check docs or try a common one
    console.log("Key:", process.env.GEMINI_API_KEY.substring(0, 5) + "...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("test");
        console.log("Success with gemini-1.5-flash");
    } catch (e) {
        console.log("Failed with gemini-1.5-flash:", e.message);
    }
}
list();
