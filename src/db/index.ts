import mongoose from 'mongoose';
import config from '../config';

let isConnected = false;
const maxRetries = 5;
let retryCount = 0;
let retryDelay = 5000; // 5 seconds

const connectDB = async (): Promise<boolean> => {
  if (isConnected) return true;
  
  try {
    await mongoose.connect(config.db.uri);
    isConnected = true;
    retryCount = 0;
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      isConnected = false;
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected. Attempting to reconnect...');
      isConnected = false;
      setTimeout(() => connectDB(), retryDelay);
    });
    
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    isConnected = false;
    
    if (retryCount < maxRetries) {
      retryCount++;
      console.log(`Retrying connection attempt ${retryCount}/${maxRetries} in ${retryDelay/1000} seconds...`);
      setTimeout(() => connectDB(), retryDelay);
      // Increase delay for next retry (exponential backoff)
      retryDelay = Math.min(retryDelay * 1.5, 60000); // Max 60 seconds
    } else {
      console.error(`Failed to connect to MongoDB after ${maxRetries} attempts`);
      console.warn('Application continuing without database connection. Some features may be unavailable.');
    }
    return false;
  }
};

export default connectDB; 