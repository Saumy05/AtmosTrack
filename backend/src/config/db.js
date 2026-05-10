const mongoose = require('mongoose');

const connectDB = async () => {
  const localMongoUri = 'mongodb://localhost:27017/atmostrack';
  const configuredUri = process.env.MONGODB_URI;

  try {
    const conn = await mongoose.connect(configuredUri || localMongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (configuredUri && configuredUri !== localMongoUri) {
      console.warn(`Primary MongoDB connection failed (${error.message}). Falling back to local MongoDB.`);

      try {
        const fallbackConn = await mongoose.connect(localMongoUri);
        console.log(`MongoDB Connected: ${fallbackConn.connection.host}`);
        return;
      } catch (fallbackError) {
        console.error(`Error: ${fallbackError.message}`);
        process.exit(1);
      }
    }

    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
