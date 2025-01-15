# Socket.IO Implementation in HappyHour

This document describes the Socket.IO implementation in the HappyHour project, which is designed to handle more than 100,000 concurrent connections efficiently.

## Architecture Overview

The Socket.IO implementation uses a scalable architecture with the following components:

- **Socket.IO Server**: Integrated with the Express.js application
- **Redis Adapter**: For horizontal scaling across multiple servers/nodes
- **Cluster Adapter**: For utilizing multiple CPU cores on a single machine
- **Connection Optimizations**: Fine-tuned settings for high concurrency

## Environment Variables

Configure Socket.IO behavior using these environment variables:

| Variable | Description | Default (Dev) | Default (Prod) |
|----------|-------------|---------------|----------------|
| `USE_REDIS` | Use Redis adapter for horizontal scaling | `false` | `true` |
| `REDIS_URL` | Redis server URL | `redis://localhost:6379` | Required in prod |
| `SOCKET_CORS_ORIGIN` | CORS origin for Socket.IO | `*` | `https://yourdomain.com` |
| `SOCKET_MAX_CONNECTIONS` | Maximum number of connections | `10000` | `100000` |

## Scaling Strategy

The implementation uses a multi-layered approach for handling 100,000+ concurrent connections:

1. **Vertical Scaling**: 
   - Optimized Socket.IO settings
   - Cluster adapter for multi-core utilization

2. **Horizontal Scaling**:
   - Redis adapter for distributing connections across multiple nodes
   - Sticky sessions for connection stability

3. **Connection Management**:
   - WebSocket transport prioritized over polling
   - Optimized ping/pong intervals
   - Memory usage optimization

## Client Connection Example

```javascript
// Client-side code
import { io } from "socket.io-client";

const socket = io("https://your-server-url", {
  transports: ["websocket"],  // Prioritize WebSockets
  upgrade: true,              // Allow transport upgrades
  reconnection: true,         // Auto reconnect
  reconnectionAttempts: 5,    // Max reconnection attempts
  timeout: 10000              // Connection timeout
});

// Event listeners
socket.on("connect", () => {
  console.log("Connected to server:", socket.id);
  
  // Join a room
  socket.emit("join-room", "roomId123");
  
  // Send a message
  socket.emit("send-message", { 
    room: "roomId123", 
    message: "Hello everyone!" 
  });
});

socket.on("receive-message", (data) => {
  console.log(`Message from ${data.senderId}: ${data.message}`);
});

socket.on("user-joined", (data) => {
  console.log(`User joined: ${data.socketId}`);
});

socket.on("disconnect", () => {
  console.log("Disconnected from server");
});
```

## Load Testing

To verify the system can handle 100,000+ connections:

1. Use tools like [Artillery](https://artillery.io/) or [LoadTest](https://github.com/alexfernandez/loadtest)
2. Gradually increase connection count while monitoring:
   - Memory usage
   - CPU utilization
   - Connection success rate
   - Message delivery latency

## Production Deployment Recommendations

For production deployments handling 100,000+ connections:

1. **Infrastructure**:
   - Use multiple server instances behind a load balancer
   - Set up Redis for session sharing
   - Configure sticky sessions in your load balancer

2. **OS Tuning**:
   - Increase maximum file descriptors: `ulimit -n 200000`
   - Optimize TCP settings (see below)

3. **Node.js Settings**:
   - Increase heap memory: `--max-old-space-size=8192`
   - Enable worker threads for CPU-intensive tasks

4. **Monitoring**:
   - Set up Socket.IO connection monitoring
   - Track memory usage and connection counts
   - Set up alerts for abnormal connection patterns

### Example TCP Optimization (Linux)

Add to `/etc/sysctl.conf`:

```
net.core.somaxconn = 65536
net.ipv4.tcp_max_syn_backlog = 65536
net.core.netdev_max_backlog = 65536
net.ipv4.ip_local_port_range = 1024 65535
net.ipv4.tcp_fin_timeout = 15
```

Apply with: `sysctl -p`

## Error Handling and Recovery

The implementation includes robust error handling:

- Automatic reconnection for Redis
- Graceful degradation when Redis is unavailable
- Client-side reconnection strategies
- Periodic logging of connection statistics 