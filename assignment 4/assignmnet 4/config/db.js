const mongoose = require('mongoose');

let mongoConnected = false;

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/secure_connect';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    mongoConnected = true;
    console.log(`[db] MongoDB connected: ${mongoose.connection.host}`);
  } catch (error) {
    mongoConnected = false;
    console.warn(
      `[db] MongoDB unavailable (${error.message}). Falling back to local JSON persistence in ./data/`
    );
  }
}

function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isMongoConnected };
