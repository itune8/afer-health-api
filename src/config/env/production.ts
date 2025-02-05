import { Config } from '../../types';

const productionConfig: Config = {
  app: {
    port: process.env.PORT || 3000,
    nodeEnv: 'production',
    apiVersion: process.env.API_VERSION || 'v1',
  },
  db: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/happyHour_prod',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    refreshSecret: process.env.JWT_REFRESH_SECRET || '',
    expiresIn: process.env.JWT_EXPIRATION || '1d',
    accessTokenExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
    refreshTokenExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
  },
  logging: {
    level: 'error',
  },
  socket: {
    enabled: process.env.ENABLE_SOCKET_IO === 'true' || true,
    useRedis: process.env.USE_REDIS === 'true' || true, // Default to true in production
    redisUrl: process.env.REDIS_URL,
    corsOrigin: process.env.SOCKET_CORS_ORIGIN || 'https://yourdomain.com',
    maxConnections: parseInt(process.env.SOCKET_MAX_CONNECTIONS || '100000'),
  },
  auth: {
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
    appleClientId: process.env.APPLE_CLIENT_ID || '',
  },
};

export default productionConfig;