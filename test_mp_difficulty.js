// Test normal room (host can startMatch immediately) for difficulty distribution
const io = require('socket.io-client');
const s = io('http://localhost:5000');
const questions = [];
let roomCode = null;

s.on('connect', () => {
    s.emit('joinRoom', {
        mode: 'normal',
        userId: '69e09c24cd32c97873eece70',
        username: 'DiffTester',
        targetClass: 'Class 10',
        subject: 'Mixed'
    });
});

s.on('roomAssigned', d => {
    roomCode = d.roomCode;
    console.log('Room:', roomCode, '— emitting startMatch');
    s.emit('startMatch', roomCode);
});

s.on('gameStarted', d => {
    console.log('Pool size:', d.totalQuestions);
});

s.on('newQuestion', q => {
    questions.push({ diff: q.difficulty, topic: (q.questionText || '').substring(0, 40) });
    console.log('Q' + questions.length + ': [' + (q.difficulty || '?') + ']');
    s.emit('submitAnswer', { roomCode, answerIndex: 0, timeRemaining: 20 });

    if (questions.length === 12) {
        const counts = {};
        questions.forEach(q => { counts[q.diff] = (counts[q.diff] || 0) + 1; });
        console.log('\nDifficulty distribution:', JSON.stringify(counts));
        const uniqueDiffs = Object.keys(counts).length;
        console.log(uniqueDiffs >= 2 ? '\nPASS: Mixed difficulty working!' : '\nFAIL: Only 1 difficulty tier!');
        s.disconnect();
        process.exit(uniqueDiffs >= 2 ? 0 : 1);
    }
});

s.on('gameError', e => { console.log('gameError:', e.msg); s.disconnect(); process.exit(1); });

setTimeout(() => { console.log('TIMEOUT'); s.disconnect(); process.exit(1); }, 20000);
