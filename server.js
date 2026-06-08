const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const { db, initDB } = require('./server/config/sqlite');
const seedQuestions = require('./server/seed/questions');

// Load env vars
dotenv.config();

// Initialize SQLite
initDB();

// Question Threshold Check (SQLite)
const countResult = db.prepare('SELECT COUNT(*) as count FROM questions').get();
const count = countResult ? countResult.count : 0;

if (count < 10000) {
    console.log(`[Boot] SQLite question count (${count}) is below production threshold. Starting rebuild...`);
    seedQuestions(); // Async, let it run in background if it's slow, or wait if needed
} else {
    console.log(`[Boot] SQLite contains ${count} questions. Production ready.`);
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Set static folder to serve client files
app.use(express.static(path.join(__dirname, 'client')));

// Routes
app.use('/api/auth', require('./server/routes/auth'));
app.use('/api/user', require('./server/routes/userRoutes'));
app.use('/api/game', require('./server/routes/gameRoutes'));
app.use('/api/learn', require('./server/routes/learnRoutes'));

// Add placeholder for missing routes that were requested previously
// app.use('/api/questions', require('./server/routes/questionRoutes'));

const { initSocket } = require('./server/socket/gameEngine');

// Initialize Game Engine Websockets
initSocket(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
