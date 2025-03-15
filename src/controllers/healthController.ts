import { Request, Response } from 'express';
import mongoose from 'mongoose';

/**
 * @desc    Get system health status
 * @route   GET /api/v1/health
 * @access  Public
 */
export const getHealth = async (req: Request, res: Response) => {
  const startTime = Date.now();
  
  try {
    // Check database connection
    const dbStatus = mongoose.connection.readyState === 1;
    
    // Determine server status based on critical dependencies
    const status = {
      server: true,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: dbStatus,
      memory: {
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
      },
      latency: Date.now() - startTime,
    };
    
    // Overall health status
    const isHealthy = status.server && status.database;
    
    // Set appropriate status code based on health
    const statusCode = isHealthy ? 200 : 503;
    
    // Set cache control headers to prevent caching health status
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    res.status(statusCode).json({
      success: isHealthy,
      status: isHealthy ? 'healthy' : 'unhealthy',
      data: status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'error',
      message: 'Failed to check system health',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * @desc    Simple ping endpoint for basic connectivity checks
 * @route   GET /api/v1/health/ping
 * @access  Public
 */
export const ping = (req: Request, res: Response) => {
  // Set appropriate headers to prevent caching
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  // For HEAD requests, just return status 200 with no body
  if (req.method === 'HEAD') {
    return res.status(200).end();
  }
  
  // For GET requests, return simple response
  res.status(200).json({
    success: true,
    message: 'pong',
    timestamp: Date.now()
  });
};

/**
 * @desc    Handle CORS preflight requests for health endpoints
 * @route   OPTIONS /api/v1/health/*
 * @access  Public
 */
export const handleCorsOptions = (req: Request, res: Response) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400'); // 24 hours
  
  // Respond with 204 No Content for OPTIONS requests
  res.status(204).end();
}; 