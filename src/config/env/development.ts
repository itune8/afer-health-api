import { Config } from '../../types';


const developmentConfig: Config = {
  app: {
    port: process.env.PORT || 3000,
    nodeEnv: 'development',
    apiVersion: process.env.API_VERSION || 'v1',
  },
  db: {
    uri: process.env.MONGODB_URI || '',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_key',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_key',
    expiresIn: process.env.JWT_EXPIRATION || '7d',
    accessTokenExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
    refreshTokenExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
  },
  logging: {
    level: 'debug',
  },
  socket: {
    // Disable Socket.IO by default in development to avoid cluster adapter errors
    enabled: process.env.ENABLE_SOCKET_IO === 'true',
    useRedis: process.env.USE_REDIS === 'true' || false,
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    corsOrigin: process.env.SOCKET_CORS_ORIGIN || '*',
    maxConnections: parseInt(process.env.SOCKET_MAX_CONNECTIONS || '10000'),
  },
  auth: {
    googleClientId: process.env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID',
    appleClientId: process.env.APPLE_CLIENT_ID || 'YOUR_APPLE_CLIENT_ID',
  },
};

export default developmentConfig; 