const { io } = require('socket.io-client');
const socket = io('http://localhost:3000');

socket.on('connect', () => {
    console.log('Connected', socket.id);
    socket.emit('joinRoom', {
        mode: 'single',
        roomCode: null,
        userId: '123456789012345678901234', // valid mongo id format
        username: 'TestUser',
        targetClass: 'Class 8',
        subject: 'Maths',
        difficulty: 'Medium',
        numQuestions: 5
    });
});

socket.on('roomUpdate', (data) => {
    console.log('roomUpdate', data);
});

socket.on('gameStarting', (data) => {
    console.log('gameStarting', data);
});

socket.on('gameStarted', (data) => {
    console.log('gameStarted', data);
});

socket.on('newQuestion', (data) => {
    console.log('newQuestion', data);
    process.exit(0);
});

socket.on('error', (err) => {
    console.error('Error:', err);
    process.exit(1);
});

setTimeout(() => {
    console.log('Timeout');
    process.exit(1);
}, 5000);
