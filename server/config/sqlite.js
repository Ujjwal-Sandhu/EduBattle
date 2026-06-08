const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../../database.sqlite');
const db = new Database(dbPath);

// Initialize tables
const initDB = () => {
    // Users table
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            avatar TEXT DEFAULT 'default-avatar.png',
            xp INTEGER DEFAULT 0,
            level INTEGER DEFAULT 1,
            wins INTEGER DEFAULT 0,
            losses INTEGER DEFAULT 0,
            totalMatches INTEGER DEFAULT 0,
            streak INTEGER DEFAULT 0,
            highestStreak INTEGER DEFAULT 0,
            lastLogin TEXT,
            lastActiveDate TEXT,
            lastDailyPlayed TEXT,
            lastDailyChallengeDate TEXT,
            userClass TEXT,
            history TEXT DEFAULT '[]',
            badges TEXT DEFAULT '[]',
            seenQuestions TEXT DEFAULT '[]',
            seenConcepts TEXT DEFAULT '[]',
            seenTopics TEXT DEFAULT '[]',
            recentTopics TEXT DEFAULT '[]',
            friends TEXT DEFAULT '[]',
            friendRequests TEXT DEFAULT '[]',
            speedAnswersCount INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Lightweight migrations for existing databases
    const cols = db.prepare(`PRAGMA table_info(users)`).all().map(c => c.name);
    if (!cols.includes('friends')) {
        db.exec(`ALTER TABLE users ADD COLUMN friends TEXT DEFAULT '[]'`);
    }
    if (!cols.includes('friendRequests')) {
        db.exec(`ALTER TABLE users ADD COLUMN friendRequests TEXT DEFAULT '[]'`);
    }

    // Questions table
    db.exec(`
        CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            targetClass TEXT,
            subject TEXT,
            chapter TEXT,
            topic TEXT,
            subtopic TEXT,
            difficulty TEXT,
            questionType TEXT,
            questionText TEXT UNIQUE NOT NULL,
            options TEXT NOT NULL, -- JSON string
            correctAnswerIndex INTEGER,
            conceptKey TEXT,
            sourceType TEXT,
            hash TEXT UNIQUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Daily Challenges table
    db.exec(`
        CREATE TABLE IF NOT EXISTS daily_challenges (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            targetClass TEXT NOT NULL,
            subjects TEXT, -- JSON string
            topics TEXT, -- JSON string
            questions TEXT, -- JSON string (IDs)
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(date, targetClass)
        )
    `);

    console.log('SQLite Database & Tables Initialized (Users, Questions, Challenges)');
};

module.exports = {
    db,
    initDB
};
