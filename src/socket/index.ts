import { createAdapter } from '@socket.io/cluster-adapter';
import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { createClient } from 'redis';
import { createAdapter as createRedisAdapter } from '@socket.io/redis-adapter';
import config from '../config';
import registerHandlers from './handlers';

// Socket.io event handlers

/**
 * Configures Socket.IO with optimizations for high scalability
 * - Uses Redis adapter for horizontal scaling across multiple servers/nodes
 * - Configures ping timeout and interval for connection reliability
 * - Implements appropriate resource limits for high concurrency
 */
export const setupSocketIO = async (httpServer: HttpServer) => {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: config.socket?.corsOrigin || "*",
      methods: ["GET", "POST"],
      credentials: true
    },
    // Increase ping timeout and interval for long-lived connections
    pingTimeout: 60000,
    pingInterval: 25000,
    // Connection throttling to prevent DoS attacks
    connectTimeout: 10000,
    // Increase buffer size for large number of connections
    maxHttpBufferSize: 1e6, // 1MB
    // Important for performance with many concurrent connections
    transports: ['websocket', 'polling'],
    allowUpgrades: true,
    // Performance optimizations for large-scale deployments
    perMessageDeflate: {
      threshold: 1024, // Only compress messages larger than 1KB
      zlibDeflateOptions: {
        level: 6, // Balance between compression ratio and CPU usage
        memLevel: 8,
        chunkSize: 16 * 1024
      }
    }
  });

  try {
    // Setup Redis adapter if configured
    if (config.socket?.useRedis) {
      console.log('Setting up Redis adapter for Socket.IO horizontal scaling');
      const pubClient = createClient({
        url: config.socket.redisUrl || 'redis://localhost:6379'
      });
      const subClient = pubClient.duplicate();
      
      await Promise.all([pubClient.connect(), subClient.connect()]);
      
      io.adapter(createRedisAdapter(pubClient, subClient));
      
      // Handle Redis connection errors
      pubClient.on('error', (err) => {
        console.error('Redis pub client error:', err);
      });
      
      subClient.on('error', (err) => {
        console.error('Redis sub client error:', err);
      });
    } else {
      // Only use cluster adapter if we can safely use it
      try {
        // For now, disable cluster adapter to avoid the error
        // The error occurs because we're not running in a proper cluster environment
        console.log('Using default Socket.IO adapter (cluster adapter disabled)');
      } catch (error) {
        console.error('Error setting up Socket.IO adapter:', error);
        // Continue without the adapter
        console.log('Using default Socket.IO adapter due to error');
      }
    }
    
    // Register all socket event handlers
    registerHandlers(io);
    
    // Log connection statistics periodically
    setInterval(() => {
      const clientCount = io.engine.clientsCount;
      console.log(`Socket.IO connections: ${clientCount}`);
    }, 60000);
    
    return io;
  } catch (error) {
    console.error('Failed to initialize Socket.IO:', error);
    throw error;
  }
}; 