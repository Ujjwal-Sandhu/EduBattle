const axios = require('axios');

// IN-MEMORY CACHE
const cache = new Map();

// STRICT EDUCATOR MAPPING
const EDUCATOR_MAP = {
    "Class 8": { Mathematics: "Magnet Brains", Science: "Magnet Brains", "Social Science": "Magnet Brains", English: "Magnet Brains", "Computer Science": "CodeWithHarry", "General Knowledge (GK)": "StudyIQ" },
    "Class 9": { Mathematics: "Magnet Brains", Science: "Magnet Brains", "Social Science": "Magnet Brains", English: "Magnet Brains", "Computer Applications": "CodeWithHarry", Physics: "Physics Wallah", Chemistry: "Physics Wallah", Biology: "Physics Wallah", History: "Magnet Brains", Geography: "Magnet Brains", "Political Science": "Magnet Brains", Economics: "Magnet Brains" },
    "Class 10": { Mathematics: "Magnet Brains", Science: "Magnet Brains", "Social Science": "Magnet Brains", English: "Magnet Brains", "Computer Applications": "CodeWithHarry" },
    "Class 11": { Physics: "Physics Wallah", Chemistry: "Physics Wallah", Mathematics: "Physics Wallah", Biology: "Physics Wallah", English: "Magnet Brains", "Computer Science": "CodeWithHarry", Accountancy: "Rajat Arora", "Business Studies": "Rajat Arora", Economics: "Rajat Arora", History: "Magnet Brains", Geography: "Magnet Brains", "Political Science": "Magnet Brains", Sociology: "Magnet Brains", Psychology: "Magnet Brains", "Physical Education": "Zaki Saudagar" },
    "Class 12": { Physics: "Physics Wallah", Chemistry: "Physics Wallah", Mathematics: "Physics Wallah", Biology: "Physics Wallah", English: "Magnet Brains", "Computer Science": "CodeWithHarry", Accountancy: "Rajat Arora", "Business Studies": "Rajat Arora", Economics: "Rajat Arora", History: "Magnet Brains", Geography: "Magnet Brains", "Political Science": "Magnet Brains", Sociology: "Magnet Brains", Psychology: "Magnet Brains", "Physical Education": "Zaki Saudagar" },
    "BTech CSE": { 
        "Mathematics": "Gajendra Purohit", "Physics": "Last Moment Tuitions", "Chemistry": "Last Moment Tuitions",
        "Basic Electrical Engineering": "Last Moment Tuitions", "Programming in C": "CodeWithHarry", 
        "Programming in Python": "CodeWithHarry", "Engineering Graphics": "Last Moment Tuitions", 
        "Communication Skills": "Last Moment Tuitions", "Data Structures & Algorithms": "TakeUForward", 
        "Object-Oriented Programming": "CodeWithHarry", "Digital Logic Design": "Gate Smashers", 
        "Computer Organization & Architecture": "Gate Smashers", "Database Management Systems (DBMS)": "CodeHelp", 
        "Operating Systems": "Gate Smashers", "Computer Networks": "Gate Smashers", "Software Engineering": "Gate Smashers", 
        "Theory of Computation": "Gate Smashers", "Compiler Design": "Gate Smashers", "Artificial Intelligence": "Krish Naik", 
        "Machine Learning": "Krish Naik", "Data Science": "Krish Naik", "Cloud Computing": "Knowledge GATE", 
        "Cyber Security": "Knowledge GATE", "Deep Learning": "Krish Naik", "Internet of Things (IoT)": "Knowledge GATE"
    }
};

async function fetchBestPlaylist(cls, subject) {
    const classAlias = {
        "Class 11 Science": "Class 11",
        "Class 11 Commerce": "Class 11",
        "Class 11 Humanities": "Class 11",
        "Class 12 Science": "Class 12",
        "Class 12 Commerce": "Class 12",
        "Class 12 Humanities": "Class 12"
    };
    const subjectAlias = {
        "Information Technology / Computer Applications": "Computer Applications",
        "Computer Science / Informatics Practices": "Computer Science",
        "Mathematics / Informatics Practices": "Mathematics",
        "Sociology / Psychology / Economics": "Sociology",
        "History": "Social Science",
        "Geography": "Social Science",
        "Political Science": "Social Science",
        "Economics": "Social Science",
        "Engineering Mathematics": "Mathematics",
        "Engineering Physics": "Physics",
        "Engineering Chemistry": "Chemistry",
        "Basic Electrical/Electronics": "Basic Electrical Engineering",
        "Programming in C / Python": "Programming in C"
    };

    const normalizedClass = classAlias[cls] || cls;
    const normalizedSubject = subjectAlias[subject] || subject;
    const cacheKey = `${normalizedClass}_${normalizedSubject}`;
    if (cache.has(cacheKey)) {
        console.log(`[YouTube] Serving from cache: ${cacheKey}`);
        return cache.get(cacheKey);
    }

    const educator = EDUCATOR_MAP[normalizedClass]?.[normalizedSubject] || "";
    if (!educator) return null;

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) return null;

    let result = await performSearch(normalizedClass, normalizedSubject, educator, apiKey);
    
    // Failsafe: Retry with simpler query
    if (!result) {
        result = await performSearch("", normalizedSubject, educator, apiKey);
    }

    if (result) {
        cache.set(cacheKey, result);
    }
    return result;
}

async function performSearch(cls, subject, educator, apiKey) {
    const query = `${cls} ${subject} full course ${educator}`.trim();
    const searchUrl = `https://www.googleapis.com/youtube/v3/search`;

    try {
        const searchRes = await axios.get(searchUrl, {
            params: {
                part: 'snippet',
                q: query,
                type: 'playlist',
                maxResults: 8,
                key: apiKey
            }
        });

        const items = searchRes.data.items;
        if (!items || items.length === 0) return null;

        const playlistIds = items.map(item => item.id.playlistId).join(',');
        
        // Fetch extra details (video count)
        const detailsUrl = `https://www.googleapis.com/youtube/v3/playlists`;
        const detailsRes = await axios.get(detailsUrl, {
            params: {
                part: 'snippet,contentDetails',
                id: playlistIds,
                key: apiKey
            }
        });

        const scoredItems = scorePlaylists(detailsRes.data.items, educator);
        if (scoredItems.length === 0) return null;

        // Sort by score DESC
        scoredItems.sort((a, b) => b.score - a.score);
        
        const winner = scoredItems[0];
        console.log(`[YouTube] Best Playlist: ${winner.snippet.title} (Score: ${winner.score})`);
        return `https://www.youtube.com/playlist?list=${winner.id}`;
    } catch (err) {
        console.error("[YouTube] API Error:", err.message);
        return null;
    }
}

function scorePlaylists(items, educator) {
    return items.map(item => {
        const title = item.snippet.title.toLowerCase();
        const channel = item.snippet.channelTitle.toLowerCase();
        const videoCount = item.contentDetails.itemCount;

        let score = 0;

        // Keywords scoring
        if (title.includes('full')) score += 5;
        if (title.includes('complete')) score += 5;
        if (title.includes('batch')) score += 3;
        if (title.includes('one shot')) score += 2;
        if (title.includes('chapter')) score += 1;
        if (title.includes('2024') || title.includes('2025')) score += 2;

        // Video count scoring
        if (videoCount > 100) score += 10;
        else if (videoCount > 50) score += 5;
        else if (videoCount > 20) score += 2;

        // Channel matching (flexible)
        if (channel.includes(educator.toLowerCase())) score += 10;

        item.score = score;
        return item;
    });
}

async function fetchTopVideo(cls, subject, topic) {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) return null;

    const query = `${cls} ${subject} ${topic} one shot complete syllabus video`.trim();
    const cacheKey = `video_${query.replace(/\s+/g, '_')}`;
    
    if (cache.has(cacheKey)) {
        console.log(`[YouTube] Serving video from cache: ${cacheKey}`);
        return cache.get(cacheKey);
    }

    const searchUrl = `https://www.googleapis.com/youtube/v3/search`;

    try {
        const searchRes = await axios.get(searchUrl, {
            params: {
                part: 'snippet',
                q: query,
                type: 'video',
                maxResults: 1,
                key: apiKey
            }
        });

        const items = searchRes.data.items;
        if (!items || items.length === 0) return null;

        const videoId = items[0].id.videoId;
        cache.set(cacheKey, videoId);
        return videoId;
    } catch (err) {
        console.error("[YouTube] API Error:", err.message);
        return null;
    }
}

module.exports = { fetchBestPlaylist, fetchTopVideo };
