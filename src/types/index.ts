// Config type definitions
export interface AppConfig {
  port: number | string;
  nodeEnv: string;
  apiVersion: string;
}

export interface DbConfig {
  uri: string;
  options: {
    useNewUrlParser: boolean;
    useUnifiedTopology: true;
  };
}

export interface JwtConfig {
  secret: string;
  refreshSecret: string;
  expiresIn: string;
  accessTokenExpiry: string;
  refreshTokenExpiry: string;
}

export interface LoggingConfig {
  level: string;
}

export interface SocketConfig {
  enabled?: boolean;
  useRedis: boolean;
  redisUrl?: string;
  corsOrigin?: string | string[];
  maxConnections?: number;
}

export interface AuthConfig {
  googleClientId: string;
  appleClientId: string;
}

export interface Config {
  app: AppConfig;
  db: DbConfig;
  jwt: JwtConfig;
  logging: LoggingConfig;
  socket?: SocketConfig;
  auth?: AuthConfig;
}

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      apiVersion?: string;
    }
  }
}