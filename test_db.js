const mongoose = require('mongoose');
const Question = require('./server/models/Question');
require('dotenv').config({ path: './server/.env' });

async function test() {
    await mongoose.connect('mongodb://localhost:27017/edubattle' || process.env.MONGO_URI);
    const count = await Question.countDocuments({});
    console.log(`Total questions: ${count}`);

    const q = await Question.findOne({});
    console.log('Sample question:', q);
    
    mongoose.connection.close();
}
test().catch(console.error);
