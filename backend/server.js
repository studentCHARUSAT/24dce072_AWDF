const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = require('./src/app');
const connectDatabase = require('./src/config/database');
require('./src/listeners/reminderListener');

const port = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in the root .env file.');
  }

  await connectDatabase();
  app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Unable to start MediSlot API:', error.message);
  process.exitCode = 1;
});
