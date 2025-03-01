import { Request, Response, NextFunction } from 'express';
import config from '../config';

/**
 * Custom logger middleware that logs request details
 * The verbosity depends on the current environment
 */
const logger = (req: Request, res: Response, next: NextFunction): void => {
  const isDevelopment = config.app.nodeEnv === 'development';
  
  if (isDevelopment) {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    if (Object.keys(req.body).length > 0) {
      console.log('Request Body:', JSON.stringify(req.body, null, 2));
    }
  } else {
    // In production, only log the method and URL, no bodies
    console.log(`${req.method} ${req.originalUrl}`);
  }
  
  next();
};

export default logger; 