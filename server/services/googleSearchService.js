const { GoogleGenerativeAI } = require("@google/generative-ai");

// IN-MEMORY CACHE
const cache = new Map();

// Initialize Gemini API
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

async function fetchTopNoteLinks(cls, subject, topic) {
    const cacheKey = `notes_${cls}_${subject}_${topic}`.replace(/\s+/g, '_');
    
    if (cache.has(cacheKey)) {
        console.log(`[AI Notes Curation] Serving from cache: ${cacheKey}`);
        return cache.get(cacheKey);
    }

    if (!genAI) {
        console.warn("[AI Notes Curation] GEMINI_API_KEY not found. Returning empty notes.");
        return [];
    }

    try {
        console.log(`[AI Notes Curation] Generating exact direct links for: ${cls} ${subject} ${topic}`);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
            You are an educational assistant. The student is looking for direct study notes and reference materials online.
            Topic: ${topic}
            Subject: ${subject}
            Class Level: ${cls}
            
            Find the 5 best, real, direct, and working URLs to study notes or articles for this specific topic from top educational websites (like Byju's, Vedantu, Khan Academy, Cuemath, Wikipedia, etc).
            DO NOT return Google search links. Return the actual, direct URLs to the pages.
            
            Return ONLY a valid JSON array of objects, exactly in this format:
            [
              { "title": "Clear, concise title of the resource", "url": "https://www.exact-direct-url.com/..." }
            ]
            No markdown blocks, no preamble, just the JSON array.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();
        
        // Clean up markdown if AI included it
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const links = JSON.parse(text);

        if (links && links.length > 0) {
            cache.set(cacheKey, links);
            return links;
        }
        return [];
    } catch (err) {
        console.error("[AI Notes Curation] Error:", err.message);
        return [];
    }
}

module.exports = { fetchTopNoteLinks };

