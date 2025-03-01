import compression from 'compression';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import { Request, Response, NextFunction } from 'express';

// Compression middleware for response optimization
export const compressionMiddleware = compression({
  level: 6, // Compression level (0-9, 6 is a good balance)
  threshold: 1024, // Only compress responses larger than 1KB
  filter: (req: Request, res: Response) => {
    // Don't compress if the request includes a cache-control header
    if (req.headers['x-no-compression']) {
      return false;
    }
    // Fallback to standard compression filter
    return compression.filter(req, res);
  },
});

// Rate limiting middleware
export const rateLimitMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req: Request) => {
    // Skip rate limiting for health checks
    return req.path === '/health' || req.path === '/ping';
  },
});

// Stricter rate limiting for auth endpoints
export const authRateLimitMiddleware = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 auth requests per windowMs
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// MongoDB injection protection
export const mongoSanitizeMiddleware = mongoSanitize({
  replaceWith: '_', // Replace prohibited characters with underscore
  onSanitize: ({ req, key }: { req: Request; key: string }) => {
    console.warn(`Sanitized key: ${key} in request from IP: ${req.ip}`);
  },
});

// Response time tracking middleware - Fixed to prevent header conflicts
export const responseTimeMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  
  // Store original res.end method
  const originalEnd = res.end.bind(res);
  
  // Override res.end to calculate response time
  res.end = function(chunk?: any, encoding?: BufferEncoding | (() => void), cb?: (() => void)) {
    const responseTime = Date.now() - startTime;
    
    // Only set headers if they haven't been sent yet
    if (!res.headersSent) {
      try {
        res.setHeader('X-Response-Time', `${responseTime}ms`);
      } catch (error) {
        // Silently fail if headers can't be set
        console.debug('Could not set response time header:', error);
      }
    }
    
    // Log slow requests (> 1000ms)
    if (responseTime > 1000) {
      console.warn(`Slow request detected: ${req.method} ${req.originalUrl} - ${responseTime}ms`);
    }
    
    // Log request details in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${responseTime}ms`);
    }
    
    // Call original end method with proper arguments handling
    if (typeof chunk === 'function') {
      // If chunk is actually the callback
      return originalEnd(chunk);
    } else if (typeof encoding === 'function') {
      // If encoding is actually the callback
      return originalEnd(chunk, encoding);
    } else {
      // Normal case
      return originalEnd(chunk, encoding as BufferEncoding, cb);
    }
  };
  
  next();
};

// Security headers middleware (enhanced helmet configuration)
export const securityHeadersMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Only set headers if they haven't been sent yet
  if (!res.headersSent) {
    try {
      // Set security headers
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
      
      // Content Security Policy
      res.setHeader('Content-Security-Policy', 
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline'; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data: https:; " +
        "font-src 'self'; " +
        "connect-src 'self'; " +
        "frame-ancestors 'none';"
      );
    } catch (error) {
      // Silently fail if headers can't be set
      console.debug('Could not set security headers:', error);
    }
  }
  
  next();
};

// Cache control middleware for different types of endpoints
export const cacheControlMiddleware = (options: { maxAge?: number; noCache?: boolean } = {}) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Only set headers if they haven't been sent yet
    if (!res.headersSent) {
      try {
        if (options.noCache) {
          // No cache for dynamic/sensitive data
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        } else {
          // Cache for specified duration (default 5 minutes)
          const maxAge = options.maxAge || 300;
          res.setHeader('Cache-Control', `public, max-age=${maxAge}`);
        }
      } catch (error) {
        // Silently fail if headers can't be set
        console.debug('Could not set cache control headers:', error);
      }
    }
    next();
  };
};

// Request size limiting middleware
export const requestSizeLimitMiddleware = (limit: string = '10mb') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const contentLength = req.get('content-length');
    if (contentLength) {
      const size = parseInt(contentLength, 10);
      const limitInBytes = parseFloat(limit) * (limit.includes('mb') ? 1024 * 1024 : 1024);
      
      if (size > limitInBytes) {
        return res.status(413).json({
          success: false,
          error: `Request entity too large. Maximum size allowed is ${limit}`,
        });
      }
    }
    next();
  };
};