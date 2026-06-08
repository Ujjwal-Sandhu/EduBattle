const express = require('express');
const router = express.Router();
const { fetchBestPlaylist, fetchTopVideo } = require('../services/youtubeService');
const { generateTopicNotes } = require('../services/studyMaterialService');

// ==========================================
// STABLE & VERIFIED LEARN ZONE CONTENT
// ==========================================
// Static links for Books and Notes (Reliable mirrors)
const EP_BOOK = "https://epathshala.nic.in/process.php?id=students&type=eTextbooks&ln=en";

const learnData = {
    "Class 8": {
        Mathematics: { notes: "https://www.learncbse.in/ncert-class-8-maths-notes/", book: EP_BOOK },
        Science: { notes: "https://www.vedantu.com/revision-notes/cbse-class-8-science-notes", book: EP_BOOK },
        "Social Science": { notes: "https://www.byjus.com/cbse-notes/class-8-social-science-notes/", book: EP_BOOK },
        English: { notes: "https://www.learncbse.in/ncert-class-8-english-notes/", book: EP_BOOK },
        "Computer Science": { notes: "https://www.geeksforgeeks.org/basics-of-computer-and-its-operations/", book: EP_BOOK },
        "General Knowledge (GK)": { notes: "https://www.jagranjosh.com/general-knowledge/gk-for-class-8-1623838275-1", book: EP_BOOK }
    },
    "Class 9": {
        Mathematics: { notes: "https://www.learncbse.in/ncert-class-9-maths-notes/", book: EP_BOOK },
        Science: { notes: "https://www.vedantu.com/revision-notes/cbse-class-9-science-notes", book: EP_BOOK },
        "Computer Applications": { notes: "https://www.geeksforgeeks.org/cbse-class-9-computer-applications-notes/", book: EP_BOOK },
        Physics: { notes: "https://www.learncbse.in/cbse-class-9-physics-notes/", book: EP_BOOK },
        Chemistry: { notes: "https://www.learncbse.in/cbse-class-9-chemistry-notes/", book: EP_BOOK },
        Biology: { notes: "https://www.learncbse.in/cbse-class-9-biology-notes/", book: EP_BOOK },
        "Social Science": { notes: "https://www.byjus.com/cbse-notes/class-9-social-science-notes/", book: EP_BOOK },
        History: { notes: "https://www.learncbse.in/cbse-class-9-history-notes/", book: EP_BOOK },
        Geography: { notes: "https://www.learncbse.in/cbse-class-9-geography-notes/", book: EP_BOOK },
        "Political Science": { notes: "https://www.learncbse.in/cbse-class-9-political-science-notes/", book: EP_BOOK },
        Economics: { notes: "https://www.learncbse.in/cbse-class-9-economics-notes/", book: EP_BOOK },
        English: { notes: "https://www.learncbse.in/ncert-class-9-english-notes/", book: EP_BOOK }
    },
    "Class 10": {
        Mathematics: { notes: "https://www.learncbse.in/ncert-class-10-maths-notes/", book: EP_BOOK },
        Science: { notes: "https://www.vedantu.com/revision-notes/cbse-class-10-science-notes", book: EP_BOOK },
        "Social Science": { notes: "https://www.byjus.com/cbse-notes/class-10-social-science-notes/", book: EP_BOOK },
        English: { notes: "https://www.learncbse.in/ncert-class-10-english-notes/", book: EP_BOOK },
        "Computer Applications": { notes: "https://www.geeksforgeeks.org/cbse-class-10-computer-science-notes/", book: EP_BOOK }
    },
    "Class 11": {
        Physics: { notes: "https://www.learncbse.in/cbse-class-11-physics-notes/", book: EP_BOOK },
        Chemistry: { notes: "https://www.vedantu.com/revision-notes/cbse-class-11-chemistry-notes", book: EP_BOOK },
        Mathematics: { notes: "https://www.learncbse.in/ncert-class-11-maths-notes/", book: EP_BOOK },
        Biology: { notes: "https://www.byjus.com/cbse-notes/class-11-biology-notes/", book: EP_BOOK },
        English: { notes: "https://www.learncbse.in/ncert-class-11-english-notes/", book: EP_BOOK },
        "Computer Science": { notes: "https://www.geeksforgeeks.org/cbse-class-11-computer-science-notes/", book: EP_BOOK },
        Accountancy: { notes: "https://www.learncbse.in/cbse-class-11-accountancy-notes/", book: EP_BOOK },
        "Business Studies": { notes: "https://www.learncbse.in/cbse-class-11-business-studies-notes/", book: EP_BOOK },
        Economics: { notes: "https://www.learncbse.in/cbse-class-11-economics-notes/", book: EP_BOOK },
        History: { notes: "https://www.learncbse.in/cbse-class-11-history-notes/", book: EP_BOOK },
        Geography: { notes: "https://www.learncbse.in/cbse-class-11-geography-notes/", book: EP_BOOK },
        "Political Science": { notes: "https://www.learncbse.in/cbse-class-11-political-science-notes/", book: EP_BOOK },
        Sociology: { notes: "https://www.learncbse.in/cbse-class-11-sociology-notes/", book: EP_BOOK },
        Psychology: { notes: "https://www.learncbse.in/cbse-class-11-psychology-notes/", book: EP_BOOK },
        "Physical Education": { notes: "https://www.learncbse.in/cbse-class-11-physical-education-notes/", book: EP_BOOK }
    },
    "Class 12": {
        Physics: { notes: "https://www.learncbse.in/cbse-class-12-physics-notes/", book: EP_BOOK },
        Chemistry: { notes: "https://www.vedantu.com/revision-notes/cbse-class-12-chemistry-notes", book: EP_BOOK },
        Mathematics: { notes: "https://www.learncbse.in/ncert-class-12-maths-notes/", book: EP_BOOK },
        Biology: { notes: "https://www.byjus.com/cbse-notes/class-12-biology-notes/", book: EP_BOOK },
        English: { notes: "https://www.learncbse.in/ncert-class-12-english-notes/", book: EP_BOOK },
        "Computer Science": { notes: "https://www.geeksforgeeks.org/cbse-class-12-computer-science-notes/", book: EP_BOOK },
        Accountancy: { notes: "https://www.learncbse.in/cbse-class-12-accountancy-notes/", book: EP_BOOK },
        "Business Studies": { notes: "https://www.learncbse.in/cbse-class-12-business-studies-notes/", book: EP_BOOK },
        Economics: { notes: "https://www.learncbse.in/cbse-class-12-economics-notes/", book: EP_BOOK },
        History: { notes: "https://www.learncbse.in/cbse-class-12-history-notes/", book: EP_BOOK },
        Geography: { notes: "https://www.learncbse.in/cbse-class-12-geography-notes/", book: EP_BOOK },
        "Political Science": { notes: "https://www.learncbse.in/cbse-class-12-political-science-notes/", book: EP_BOOK },
        Sociology: { notes: "https://www.learncbse.in/cbse-class-12-sociology-notes/", book: EP_BOOK },
        Psychology: { notes: "https://www.learncbse.in/cbse-class-12-psychology-notes/", book: EP_BOOK },
        "Physical Education": { notes: "https://www.learncbse.in/cbse-class-12-physical-education-notes/", book: EP_BOOK }
    },
    "BTech CSE": {
        Mathematics: { notes: "https://www.geeksforgeeks.org/engineering-mathematics-tutorials/", book: "https://www.geeksforgeeks.org/" },
        Physics: { notes: "https://www.lastmomenttuitions.com/engineering-physics/", book: "https://www.lastmomenttuitions.com/" },
        Chemistry: { notes: "https://www.lastmomenttuitions.com/engineering-chemistry/", book: "https://www.lastmomenttuitions.com/" },
        "Basic Electrical Engineering": { notes: "https://www.lastmomenttuitions.com/basic-electrical-engineering/", book: "https://www.lastmomenttuitions.com/" },
        "Programming in C": { notes: "https://www.geeksforgeeks.org/c-programming-language/", book: "https://www.geeksforgeeks.org/" },
        "Programming in Python": { notes: "https://www.geeksforgeeks.org/python-programming-language/", book: "https://www.geeksforgeeks.org/" },
        "Engineering Graphics": { notes: "https://www.lastmomenttuitions.com/engineering-graphics/", book: "https://www.lastmomenttuitions.com/" },
        "Communication Skills": { notes: "https://www.lastmomenttuitions.com/communication-skills/", book: "https://www.lastmomenttuitions.com/" },
        "Data Structures & Algorithms": { notes: "https://www.geeksforgeeks.org/data-structures/", book: "https://www.geeksforgeeks.org/" },
        "Object-Oriented Programming": { notes: "https://www.geeksforgeeks.org/object-oriented-programming-in-java/", book: "https://www.geeksforgeeks.org/" },
        "Digital Logic Design": { notes: "https://www.geeksforgeeks.org/digital-logic-design-tutorial/", book: "https://www.geeksforgeeks.org/" },
        "Computer Organization & Architecture": { notes: "https://www.geeksforgeeks.org/computer-organization-and-architecture-tutorials/", book: "https://www.geeksforgeeks.org/" },
        "Database Management Systems (DBMS)": { notes: "https://www.geeksforgeeks.org/dbms/", book: "https://www.geeksforgeeks.org/" },
        "Operating Systems": { notes: "https://www.geeksforgeeks.org/operating-systems/", book: "https://www.geeksforgeeks.org/" },
        "Computer Networks": { notes: "https://www.geeksforgeeks.org/computer-network-tutorials/", book: "https://www.geeksforgeeks.org/" },
        "Software Engineering": { notes: "https://www.geeksforgeeks.org/software-engineering/", book: "https://www.geeksforgeeks.org/" },
        "Theory of Computation": { notes: "https://www.geeksforgeeks.org/theory-of-computation-tutorials/", book: "https://www.geeksforgeeks.org/" },
        "Compiler Design": { notes: "https://www.geeksforgeeks.org/compiler-design-tutorials/", book: "https://www.geeksforgeeks.org/" },
        "Artificial Intelligence": { notes: "https://www.geeksforgeeks.org/artificial-intelligence/", book: "https://www.geeksforgeeks.org/" },
        "Machine Learning": { notes: "https://www.geeksforgeeks.org/machine-learning/", book: "https://www.geeksforgeeks.org/" },
        "Data Science": { notes: "https://www.geeksforgeeks.org/data-science-tutorial/", book: "https://www.geeksforgeeks.org/" },
        "Cloud Computing": { notes: "https://www.geeksforgeeks.org/cloud-computing/", book: "https://www.geeksforgeeks.org/" },
        "Cyber Security": { notes: "https://www.geeksforgeeks.org/cyber-security-tutorial/", book: "https://www.geeksforgeeks.org/" },
        "Deep Learning": { notes: "https://www.geeksforgeeks.org/deep-learning-tutorial/", book: "https://www.geeksforgeeks.org/" },
        "Internet of Things (IoT)": { notes: "https://www.geeksforgeeks.org/internet-of-things-iot-tutorial/", book: "https://www.geeksforgeeks.org/" }
    }
};

router.get('/resources', async (req, res) => {
    const { class: cls, subject: subj } = req.query;

    if (!cls || !subj) {
        return res.status(400).json({ msg: 'Class and Subject are required.' });
    }

    const classAlias = {
        "Class 11 (Science)": "Class 11",
        "Class 11 (Commerce)": "Class 11",
        "Class 11 (Humanities)": "Class 11",
        "Class 11 Science": "Class 11",
        "Class 11 Commerce": "Class 11",
        "Class 11 Humanities": "Class 11",
        "Class 12 (Science)": "Class 12",
        "Class 12 (Commerce)": "Class 12",
        "Class 12 (Humanities)": "Class 12",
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
    const normalizedSubject = subjectAlias[subj] || subj;
    const classData = learnData[normalizedClass];
    let data = classData ? { ...classData[normalizedSubject] } : null;

    if (data) {
        // DYNAMICALLY FETCH YOUTUBE PLAYLIST
        const videoUrl = await fetchBestPlaylist(normalizedClass, normalizedSubject);
        
        // Convert to embed format if it's a playlist URL
        if (videoUrl && videoUrl.includes('list=')) {
            const listId = videoUrl.split('list=')[1];
            data.video = `https://www.youtube.com/embed/videoseries?list=${listId}`;
        } else {
            data.video = videoUrl || ""; // Fallback to whatever returned or empty
        }

        res.json(data);
    } else {
        res.status(404).json({ msg: 'Content not available' });
    }
});

router.get('/video', async (req, res) => {
    const { class: cls, subject: subj, topic } = req.query;

    if (!cls || !subj || !topic) {
        return res.status(400).json({ msg: 'Class, Subject, and Topic are required.' });
    }

    const videoId = await fetchTopVideo(cls, subj, topic);
    if (videoId) {
        res.json({ videoId });
    } else {
        res.status(404).json({ msg: 'Video not found' });
    }
});

router.get('/generate-notes', async (req, res) => {
    const { class: cls, subject: subj, topic, type } = req.query;

    if (!cls || !subj || !topic) {
        return res.status(400).json({ msg: 'Class, Subject, and Topic are required.' });
    }

    const markdownNotes = await generateTopicNotes(cls, subj, topic, type || 'detailed');
    res.json({ notes: markdownNotes });
});

module.exports = router;
