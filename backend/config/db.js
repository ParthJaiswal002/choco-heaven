import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let isLocal = true;

export const connectDB = async () => {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('MongoDB Connected Successfully via Mongoose');
      isLocal = false;
    } catch (error) {
      console.error('MongoDB connection failed, falling back to Local JSON DB:', error.message);
      isLocal = true;
    }
  } else {
    console.log('No MONGODB_URI provided. Running on Local JSON DB.');
    isLocal = true;
  }
  return isLocal;
};

export const getIsLocal = () => isLocal;
