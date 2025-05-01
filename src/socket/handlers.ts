import { Server as SocketServer, Socket } from 'socket.io';

/**
 * Register all socket event handlers
 * @param io The Socket.IO server instance
 */
export default function registerHandlers(io: SocketServer): void {
  // Connection event
  io.on('connection', (socket: Socket) => {
    console.log(`User connected: ${socket.id}`);
    
    // Join a room (for targeted broadcasting)
    socket.on('join-room', (roomId: string) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room: ${roomId}`);
      
      // Notify room members of new user
      socket.to(roomId).emit('user-joined', { 
        socketId: socket.id,
        timestamp: new Date()
      });
    });
    
    // Leave a room
    socket.on('leave-room', (roomId: string) => {
      socket.leave(roomId);
      console.log(`Socket ${socket.id} left room: ${roomId}`);
      
      // Notify room members
      socket.to(roomId).emit('user-left', { 
        socketId: socket.id,
        timestamp: new Date()
      });
    });
    
    // Handle chat messages
    socket.on('send-message', (data: { room?: string, message: string }) => {
      const { room, message } = data;
      
      if (room) {
        // Send to specific room
        socket.to(room).emit('receive-message', {
          senderId: socket.id,
          message,
          timestamp: new Date()
        });
      } else {
        // Broadcast to all except sender
        socket.broadcast.emit('receive-message', {
          senderId: socket.id,
          message,
          timestamp: new Date()
        });
      }
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
    
    // Error handling
    socket.on('error', (error) => {
      console.error(`Socket ${socket.id} error:`, error);
    });
  });
  
  // Middleware for connection throttling (prevents DoS)
  io.use((socket, next) => {
    // Add custom authentication or rate limiting here if needed
    next();
  });
} 