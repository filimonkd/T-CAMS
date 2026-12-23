const mongoose = require('mongoose');

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 5000;
const SERVER_SELECTION_TIMEOUT_MS = 10000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectDB() {
  mongoose.set('strictQuery', true);

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('FATAL ERROR: MONGODB_URI environment variable is not defined.');
    console.error('Please set MONGODB_URI in your .env file or hosting provider dashboard.');
    process.exit(1);
  }

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS });
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.error(`❌ MongoDB Connection Error (attempt ${attempt}/${MAX_ATTEMPTS}): ${error.message}`);
      if (attempt < MAX_ATTEMPTS) await sleep(RETRY_DELAY_MS * attempt);
    }
  }

  // A free Atlas M0 cluster auto-pauses after ~30 days with no connections and
  // refuses every connection until it is resumed by hand.
  console.error('Giving up. If this is an Atlas M0 cluster, check whether it was auto-paused for inactivity.');
  process.exit(1);
}

async function pingDB() {
  if (mongoose.connection.readyState !== 1) return false;
  await mongoose.connection.db.admin().ping();
  return true;
}

module.exports = { connectDB, pingDB };
