const mongoose = require('mongoose');

async function connectDb(uri, logger = console) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  logger.info('[ticket-service] MongoDB connected');
}

module.exports = { connectDb };
