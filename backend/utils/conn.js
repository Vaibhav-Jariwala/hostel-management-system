const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing');
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connection SUCCESS');
        console.log('Database:', mongoose.connection.name);

    } catch (error) {
        console.error('MongoDB connection FAIL:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;