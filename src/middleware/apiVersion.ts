import { Request, Response, NextFunction } from 'express';
import config from '../config';

/**
 * Middleware to create a versioned API path
 * This will handle different API versions and route to appropriate handlers
 */
const apiVersion = (req: Request, res: Response, next: NextFunction): void => {
  // Save the original URL for logging
  const originalUrl = req.url;
  
  // Check if URL already has a version (v1, v2, etc.)
  const versionRegex = /\/api\/v(\d+)\//;
  const hasVersion = versionRegex.test(req.url);
  
  // If URL starts with /api/ but doesn't have a version, add the default version
  if (!hasVersion && req.url.startsWith('/api/')) {
    req.url = req.url.replace('/api/', `/api/${config.app.apiVersion}/`);
  }
  
  // Add version info to request object for later use in routes
  if (hasVersion) {
    const match = req.url.match(versionRegex);
    if (match && match[1]) {
      // @ts-ignore - Adding custom property to request
      req.apiVersion = `v${match[1]}`;
    }
  } else {
    // @ts-ignore - Adding custom property to request
    req.apiVersion = config.app.apiVersion;
  }
  
  // Log URL transformation in development mode
  if (config.app.nodeEnv === 'development' && originalUrl !== req.url) {
    console.log(`API Version: Transformed ${originalUrl} to ${req.url}`);
  }
  
  next();
};

export default apiVersion; 