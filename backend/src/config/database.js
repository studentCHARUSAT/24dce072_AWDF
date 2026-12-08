const mongoose = require('mongoose');

async function connectDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be set in the root .env file.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');
}

module.exports = connectDatabase;
