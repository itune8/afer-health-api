# HappyHour Installation Guide

This guide provides comprehensive instructions for setting up and running the HappyHour application in different environments.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Deployment](#deployment)
- [Scaling for High Traffic](#scaling-for-high-traffic)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before installing HappyHour, ensure your system meets the following requirements:

### Required Software
- **Node.js**: Version 14.x or higher
  - [Download Node.js](https://nodejs.org/)
  - Verify installation: `node --version`
- **MongoDB**: Version 4.4 or higher
  - [Download MongoDB](https://www.mongodb.com/try/download/community)
  - Verify installation: `mongod --version`
- **Redis** (required for production/scaling):
  - [Download Redis](https://redis.io/download)
  - Verify installation: `redis-cli --version`

### System Requirements
- **Development**: 
  - 2+ CPU cores
  - 4GB+ RAM
  - 1GB+ free disk space
- **Production**:
  - 4+ CPU cores
  - 8GB+ RAM (16GB+ recommended for high traffic)
  - 10GB+ free disk space
  - Increased system limits (see [Scaling section](#scaling-for-high-traffic))

## Installation

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd happyHour
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create Environment Configuration
Create a `.env` file in the project root directory with the following variables:

```
# Server Configuration
PORT=3000
NODE_ENV=development  # Options: development, production
API_VERSION=v1        # Default API version

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/happyHour

# Security
JWT_SECRET=your_super_secure_secret_key_here
JWT_REFRESH_SECRET=another_secure_secret_key_for_refresh_tokens
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d

# Logging
LOG_LEVEL=debug  # Options: error, warn, info, debug

# Socket.IO Configuration (for real-time features)
USE_REDIS=false  # Set to true in production
REDIS_URL=redis://localhost:6379
SOCKET_CORS_ORIGIN=*
SOCKET_MAX_CONNECTIONS=10000
```

## Configuration

### API Versions
The application supports multiple API versions. You can set the default version in the `.env` file:
```
API_VERSION=v1  # or v2
```

### Database Configuration
For MongoDB configuration, update the connection string in the `.env` file:
```
MONGODB_URI=mongodb://username:password@host:port/database?options
```

For a local MongoDB instance without authentication:
```
MONGODB_URI=mongodb://localhost:27017/happyHour
```

### Socket.IO Configuration
For real-time features, configure Socket.IO settings:

```
# Socket.IO configuration
USE_REDIS=false                # Set to true for horizontal scaling
REDIS_URL=redis://localhost:6379  # Redis connection string
SOCKET_CORS_ORIGIN=*           # CORS origin (* for development)
SOCKET_MAX_CONNECTIONS=10000   # Maximum concurrent connections
```

## Running the Application

### Development Mode
Start the application in development mode with hot reloading:
```bash
npm run dev
```

This will:
- Watch for file changes
- Automatically restart the server
- Use development environment settings

### Production Build
Build the TypeScript code for production:
```bash
npm run build
```

This compiles TypeScript files to JavaScript in the `dist` directory.

### Running in Production
Start the application in production mode:
```bash
npm start
# OR
npm run prod  # Sets NODE_ENV=production automatically
```

### Verifying Installation
Once the application is running, you can verify it's working correctly:

1. Open your browser and navigate to:
   - API Status: http://localhost:3000/api/v1/status
   - API Info: http://localhost:3000/api

2. Test the WebSocket connection (if using Socket.IO functionality) with a WebSocket client.

## Deployment

### Docker Deployment (Recommended)
A `Dockerfile` and `docker-compose.yml` are provided for containerized deployment:

1. Build the Docker image:
   ```bash
   docker build -t happyhour-app .
   ```

2. Run with Docker Compose (includes MongoDB and Redis):
   ```bash
   docker-compose up -d
   ```

### Manual Deployment
For manual deployment on a server:

1. Clone the repository and install dependencies
2. Create and configure the `.env` file for production
3. Build the application:
   ```bash
   npm run build
   ```
4. Start using a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start dist/index.js --name "happyhour"
   ```

## Scaling for High Traffic

For handling high traffic (100,000+ concurrent connections):

### System Configuration
Increase system limits on Linux servers by adding to `/etc/sysctl.conf`:
```
net.core.somaxconn = 65536
net.ipv4.tcp_max_syn_backlog = 65536
net.core.netdev_max_backlog = 65536
net.ipv4.ip_local_port_range = 1024 65535
net.ipv4.tcp_fin_timeout = 15
```

Apply changes:
```bash
sudo sysctl -p
```

Increase open file limits:
```bash
ulimit -n 200000
```

### Horizontal Scaling
1. Enable Redis adapter by setting in `.env`:
   ```
   USE_REDIS=true
   REDIS_URL=your_redis_connection_string
   ```

2. Deploy multiple instances behind a load balancer:
   - Use sticky sessions for WebSocket connections
   - Configure health checks on the `/health` endpoint

3. MongoDB scaling:
   - Consider using MongoDB Atlas for managed scaling
   - Or set up MongoDB replication for high availability

## Troubleshooting

### Common Issues

#### MongoDB Connection Errors
**Problem**: Unable to connect to MongoDB
**Solution**:
- Check if MongoDB is running: `sudo systemctl status mongod`
- Verify connection string in `.env` file
- Ensure network connectivity and firewall settings

#### Socket.IO Connection Issues
**Problem**: WebSocket connections failing
**Solution**:
- Verify Redis is running (if `USE_REDIS=true`)
- Check client-side connection parameters
- Ensure CORS settings match your client origin

#### API Version Issues
**Problem**: Getting 404 on API endpoints
**Solution**:
- Check API version in URL path (/api/v1/... or /api/v2/...)
- Verify API version in `.env` file matches the one you're trying to access

#### JWT Authentication Issues
**Problem**: Authentication failing with "Invalid token" errors
**Solution**:
- Ensure JWT_SECRET and JWT_REFRESH_SECRET are properly set
- Check token expiration times in your config
- Verify client is sending token in Authorization header

### Getting Help
If you encounter issues not covered here:
- Check the logs: `npm run logs` (if using PM2)
- Create an issue in the project repository
- Review the project documentation in README.md

## Additional Resources

- [API Documentation](./README.md#api-endpoints)
- [Socket.IO Documentation](./SOCKET.md)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Node.js Documentation](https://nodejs.org/en/docs/)
- [Socket.IO Official Documentation](https://socket.io/docs/) 