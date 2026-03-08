import mongoose from 'mongoose';
import { ENV } from './env';

export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(ENV.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
};
