require('dotenv').config();

const mongoose = require('mongoose');

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it as a repository secret for the keep-alive workflow.');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const { db } = mongoose.connection;
  await db.admin().ping();
  const users = await db.collection('users').estimatedDocumentCount();
  console.log(`Keep-alive ok: connected to ${mongoose.connection.host}, ${users} users.`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(`Keep-alive failed: ${err.message}`);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
