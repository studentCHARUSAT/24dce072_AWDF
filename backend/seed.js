const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Doctor = require('./src/models/Doctor');

const doctors = [
  { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Neha Patel', specialization: 'Neurology', consultationFee: 1200, isAvailable: false },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be set in the root .env file.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $set: doctor }, { upsert: true, runValidators: true });
  }
  console.log('Seeded three MediSlot doctors.');
}

seed()
  .catch((error) => {
    console.error('Unable to seed doctors:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
