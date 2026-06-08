const { GoogleGenerativeAI } = require("@google/generative-ai");

// IN-MEMORY CACHE
const notesCache = new Map();

// Initialize Gemini API
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

async function generateTopicNotes(cls, subject, topic, type = 'detailed') {
    const cacheKey = `ainotes_${type}_${cls}_${subject}_${topic}`.replace(/\s+/g, '_');
    
    if (notesCache.has(cacheKey)) {
        return notesCache.get(cacheKey);
    }

    if (!genAI) {
        return "⚠️ **AI Assistant is currently offline.** Please add your Gemini API Key to use this feature.";
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        let instructions = '';

        switch (type) {
            case 'detailed':
                instructions = `
                    Generate highly engaging, comprehensive, and detailed study notes.
                    STRUCTURE:
                    1. **🌟 Introduction**: Hook and key topics.
                    2. **📚 Detailed Notes**: In-depth explanations of concepts.
                    3. **💡 Clear Examples**: 2-3 step-by-step examples.
                    4. **🎯 Exam Focus**: 3-4 frequently asked exam questions.
                `;
                break;
            case 'revision':
                instructions = `
                    Generate quick revision notes suitable for reading the night before an exam.
                    STRUCTURE:
                    1. **⚡ Quick Recap**: A fast-paced, high-level overview.
                    2. **🔍 Difference Between / Comparisons**: Key comparative concepts.
                    3. **🚨 Common Mistakes**: Pitfalls students should avoid.
                `;
                break;
            case 'short':
                instructions = `
                    Generate ultra-short, bite-sized notes (Cheat Sheet format).
                    STRUCTURE:
                    1. **🔥 Core Facts**: Heavily bulleted, dense, and concise points. No long paragraphs. Just the absolute core facts needed.
                    2. **🧮 Important Formulas**: If there are any mathematical, chemical, or physical formulas related to this topic, list them here clearly. If there are none, you can omit this section.
                `;
                break;
            case 'practice':
                instructions = `
                    CRITICAL INSTRUCTION: You MUST generate EXACTLY 20 practice questions. You must count them to ensure there are exactly 20.
                    CRITICAL INSTRUCTION: DO NOT PROVIDE ANY ANSWERS. ONLY provide the questions.
                    
                    STRUCTURE:
                    ### 🟢 Easy Level (Questions 1 to 5)
                    Generate 5 basic conceptual questions.
                    
                    ### 🟡 Medium Level (Questions 6 to 15)
                    Generate 10 application-based questions.
                    
                    ### 🔴 Hard Level (Questions 16 to 20)
                    Generate 5 complex, multi-step problems or critical thinking questions.
                    
                    FORMAT: Clearly number the questions 1 through 20. Do not include any answer keys, solutions, or hints at the end.
                `;
                break;
            case 'resources':
                instructions = `
                    Generate a list of extra study resources for this topic.
                    STRUCTURE:
                    1. **📺 Recommended Video Searches**: Suggest 3 highly specific YouTube search queries for deep dives into this topic. Format them as clickable Markdown links. (Format: [Search YouTube for "..."](https://www.youtube.com/results?search_query=...))
                    2. **🌐 Recommended Web Searches**: Suggest 3 highly specific Google search queries for finding interactive simulations, worksheets, or advanced notes. Format them as clickable Markdown links. (Format: [Search Google for "..."](https://www.google.com/search?q=...))
                    3. **📚 Standard Books**: Name 2 or 3 standard textbooks or reference books that are excellent for this topic.
                    CRITICAL: Do NOT attempt to guess direct URLs to specific website pages (like Byjus or Vedantu) as they often result in broken links. ONLY use the safe Google and YouTube search URL formats shown above.
                `;
                break;
            default:
                instructions = "Generate a helpful summary of this topic.";
        }

        const prompt = `
            You are an expert, encouraging tutor for students in ${cls}.
            Subject: ${subject}
            Topic: ${topic}
            
            TASK:
            ${instructions}

            TONE: Supportive, clear, academic.
            FORMAT: Use Markdown formatting exclusively (bolding, lists, headings). Do not wrap the response in markdown code blocks, just return raw markdown text.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();
        
        notesCache.set(cacheKey, text);
        return text;
    } catch (err) {
        console.error("[AI Notes Generation] Error:", err.message);
        return "⚠️ An error occurred while generating content. Please try again later.";
    }
}

module.exports = { generateTopicNotes };
