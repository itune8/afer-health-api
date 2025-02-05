// Load environment variables from .env file immediately
import dotenv from 'dotenv';

// Load .env file
dotenv.config();

import developmentConfig from './env/development';
import productionConfig from './env/production';
import { Config } from '../types';

const nodeEnv = process.env.NODE_ENV || 'development';

const config: Config = (nodeEnv === 'production') ? productionConfig : developmentConfig;

export default config; 