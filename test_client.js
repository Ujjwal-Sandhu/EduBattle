const io = require('socket.io-client');
const socket = io('http://localhost:5000');

socket.on('connect', () => {
    console.log('Connected to server, ID:', socket.id);
    
    // Mimic the single player game start
    socket.emit('joinRoom', {
        mode: 'single',
        roomCode: null,
        userId: '123456789012345678901234', // dummy ObjectId
        username: 'TestUser',
        targetClass: 'Class 8',
        subject: 'Maths',
        difficulty: 'Medium',
        numQuestions: 5
    });
});

socket.on('gameStarting', (data) => console.log('gameStarting:', data));
socket.on('gameStarted', (data) => console.log('gameStarted:', data));
socket.on('newQuestion', (data) => console.log('newQuestion:', data));
socket.on('gameError', (data) => console.log('gameError:', data));
socket.on('roomUpdate', (data) => console.log('roomUpdate:', data));
socket.on('disconnect', () => console.log('Disconnected'));
