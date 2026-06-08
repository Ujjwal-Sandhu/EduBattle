const mongoose = require('mongoose');
require('dotenv').config({ path: './server/.env' });
const { initSocket } = require('./server/socket/gameEngine');

// We just want to test selectQuestionsForRoom, but it's not exported.
// Let's copy it from gameEngine.js and test it.
const fs = require('fs');
const code = fs.readFileSync('./server/socket/gameEngine.js', 'utf8');

console.log("Checking gameEngine.js for new logic:");
console.log(code.includes('isContinuous ? 300 : 100') ? "New logic found!" : "Old logic!");
