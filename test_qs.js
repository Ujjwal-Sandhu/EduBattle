const mongoose = require('mongoose');
const Question = require('./server/models/Question');
require('dotenv').config({ path: './server/.env' });

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

async function selectQuestionsForRoom(room) {
    const { targetClass, subject, difficulty, mixedSubjects, numQuestions } = room.settings;
    const requested = numQuestions || 5; 
    
    let excludedIds = [];

    const query = { targetClass };
    if (!mixedSubjects && subject) query.subject = subject;
    if (difficulty) query.difficulty = difficulty;
    query._id = { $nin: excludedIds };

    // 1. Fetch a large enough pool in ONE query
    const rawPool = await Question.find(query).limit(100).lean();

    if (rawPool.length === 0) {
        // Fallback: ignore excludedIds if pool is empty
        delete query._id;
        const fallbackPool = await Question.find(query).limit(requested).lean();
        return shuffle(fallbackPool);
    }

    // 2. Group by Topic (and Subject for mixed)
    const grouped = {};
    rawPool.forEach(q => {
        const key = mixedSubjects ? `${q.subject}|${q.topic}` : q.topic;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(q);
    });

    // 3. Shuffle each sub-pool
    Object.keys(grouped).forEach(k => {
        grouped[k] = shuffle(grouped[k]);
    });

    // 4. Cyclic selection from groups
    const finalSelection = [];
    const keys = shuffle(Object.keys(grouped));
    let keyIdx = 0;
    
    while (finalSelection.length < requested && keys.length > 0) {
        const currentKey = keys[keyIdx % keys.length];
        const topicPool = grouped[currentKey];
        
        if (topicPool && topicPool.length > 0) {
            finalSelection.push(topicPool.shift());
        } else {
            keys.splice(keyIdx % keys.length, 1);
            if (keys.length === 0) break;
            keyIdx--;
        }
        keyIdx++;
    }

    return shuffle(finalSelection);
}

async function test() {
    await mongoose.connect('mongodb://localhost:27017/edubattle' || process.env.MONGO_URI);
    try {
        const room = {
            settings: {
                targetClass: 'Class 8',
                subject: 'Maths',
                difficulty: 'Medium',
                mixedSubjects: false,
                numQuestions: 5
            }
        };
        const qs = await selectQuestionsForRoom(room);
        console.log(`Selected ${qs.length} questions for Single Subject`);

        const roomMixed = {
            settings: {
                targetClass: 'Class 8',
                difficulty: 'Medium',
                mixedSubjects: true,
                numQuestions: 5
            }
        };
        const qsMixed = await selectQuestionsForRoom(roomMixed);
        console.log(`Selected ${qsMixed.length} questions for Mixed Subjects`);
    } catch (err) {
        console.error(err);
    }
    mongoose.connection.close();
}

test();
