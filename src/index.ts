// Load environment variables first, before any other imports
import './env';

import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import http from 'http';
import config from './config';
import connectDB from './db';
import logger from './middleware/logger';
import apiVersion from './middleware/apiVersion';
import apiRoutes from './api';
import { setupSocketIO } from './socket';
import { ping, getHealth } from './controllers/healthController';
import { specs, swaggerUi } from './config/swagger';
import {
  compressionMiddleware,
  rateLimitMiddleware,
  mongoSanitizeMiddleware,
  responseTimeMiddleware,
  securityHeadersMiddleware,
  cacheControlMiddleware,
  requestSizeLimitMiddleware,
} from './middleware/performance';

// Create Express app
const app = express();
const server = http.createServer(app);

// Trust proxy for accurate IP addresses (important for rate limiting)
app.set('trust proxy', 1);

// Apply performance and security middleware early
app.use(responseTimeMiddleware);
app.use(compressionMiddleware);
app.use(rateLimitMiddleware);
app.use(requestSizeLimitMiddleware('50mb')); // Increased for file uploads
app.use(mongoSanitizeMiddleware);
app.use(securityHeadersMiddleware);

// Apply standard middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://paperdoll.com', 'https://www.paperdoll.com', 'https://admin.paperdoll.com']
    : true,
  credentials: true,
  optionsSuccessStatus: 200,
}));
app.use(helmet({
  contentSecurityPolicy: false, // We handle CSP in our custom middleware
  crossOriginEmbedderPolicy: false, // Allow embedding for Swagger UI
}));
app.use(morgan(config.logging.level));
app.use(logger);

// Swagger Documentation - serve before API versioning
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(specs, {
  explorer: true,
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info { margin: 20px 0 }
    .swagger-ui .scheme-container { 
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      padding: 10px;
      border-radius: 5px;
    }
  `,
  customSiteTitle: 'Afer Health API Documentation',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    tryItOutEnabled: true,
  },
}));

// Connect to MongoDB
connectDB().then(async (isConnected) => {
  if (!isConnected) {
    console.warn('Starting server without MongoDB connection. Some features may be unavailable.');
  }
  
  // Initialize Socket.IO
  try {
    if (config.socket?.enabled) {
      await setupSocketIO(server);
      console.log('Socket.IO initialized successfully');
    } else {
      console.log('Socket.IO is disabled in configuration');
    }
  } catch (error) {
    console.error('Failed to initialize Socket.IO:', error);
  }
  
  // API Version middleware
  app.use(apiVersion);
  
  // Root-level health endpoints (no versioning needed for these)
  // Apply no-cache for health endpoints
  app.get('/health', cacheControlMiddleware({ noCache: true }), getHealth);
  app.head('/health', cacheControlMiddleware({ noCache: true }), getHealth);
  app.get('/ping', cacheControlMiddleware({ noCache: true }), ping);
  app.head('/ping', cacheControlMiddleware({ noCache: true }), ping);
  
  // Basic route with caching for static content
  app.get('/', cacheControlMiddleware({ maxAge: 3600 }), (req: Request, res: Response) => {
    res.json({ 
      message: 'Welcome to Afer Health API!',
      version: config.app.apiVersion,
     
      
      
    });
  });
  
  // Mount API routes
  app.use('/api', apiRoutes);
  
  // Handle 404 errors
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: `Route ${req.originalUrl} not found`,
      availableEndpoints: {
        documentation: '/api-docs',
        health: '/health',
        api: '/api',
        v1: '/api/v1',
        v2: '/api/v2',
      },
    });
  });
  
  // Global error handler - Fixed to prevent double response sending
  app.use((error: any, req: Request, res: Response, next: any) => {
    console.error('Global error handler:', error);
    
    // Check if response has already been sent
    if (res.headersSent) {
      // If headers have already been sent, delegate to default Express error handler
      return next(error);
    }
    
    // Don't leak stack trace in production
    const errorResponse: any = {
      success: false,
      error: error.message || 'Internal Server Error',
      timestamp: new Date().toISOString(),
      requestId: req.headers['x-request-id'] || 'unknown',
    };
    
    if (config.app.nodeEnv === 'development') {
      errorResponse.stack = error.stack;
      errorResponse.details = error;
    }
    
    const statusCode = error.statusCode || error.status || 500;
    
    try {
      res.status(statusCode).json(errorResponse);
    } catch (sendError) {
      // If we can't send the error response, log it
      console.error('Failed to send error response:', sendError);
    }
  });
  
  // Start server
  const PORT = config.app.port;
  
  server.listen(PORT, () => {
    console.log(`🚀 Server running in ${config.app.nodeEnv} mode on port ${PORT}`);
    console.log(`📖 API Documentation available at: http://localhost:${PORT}/api-docs`);
    console.log(`🔧 API version: ${config.app.apiVersion} (default)`);
    console.log(`🆕 API v2 available at: http://localhost:${PORT}/api/v2`);
    console.log(`⚡ Performance optimizations enabled:`);
    console.log(`   - Compression: ✅`);
    console.log(`   - Rate limiting: ✅ (100 req/15min, 10 auth/15min)`);
    console.log(`   - Response time tracking: ✅`);
    console.log(`   - Security headers: ✅`);
    console.log(`   - MongoDB sanitization: ✅`);
    if (config.socket?.enabled) {
      console.log(`🔌 Socket.IO enabled with maximum capacity of ${config.socket?.maxConnections || 'unlimited'} connections`);
    } else {
      console.log('🔌 Socket.IO is disabled');
    }
    console.log(`💓 Health check endpoints: /health and /ping`);
    console.log(`🔗 Base URL: http://localhost:${PORT}`);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error('Unhandled Promise Rejection:', err);
  // Close server & exit process
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
}); 