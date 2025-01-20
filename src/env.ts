// This file is to be imported at the very start of the application
import dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Determine which env file to load based on NODE_ENV
const nodeEnv = process.env.NODE_ENV || 'development';
const envFileName = nodeEnv === 'production' ? '.env.prod' : '.env.dev';

// Try to find the most specific env file first, then fallback to .env
const envPaths = [
  path.resolve(process.cwd(), envFileName),
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../' + envFileName),
  path.resolve(process.cwd(), '../.env'),
  path.resolve(__dirname, '../' + envFileName),
  path.resolve(__dirname, '../.env'),
];

let envLoaded = false;

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    const result = dotenv.config({ path: envPath });
    if (!result.error) {
      envLoaded = true;
      console.log(`Loaded environment variables from ${envPath}`);
      break;
    } else {
      console.error(`Error loading env file from ${envPath}:`, result.error);
    }
  }
}

if (!envLoaded) {
  console.error('Failed to load any environment file (.env.dev, .env.prod, or .env). Environment variables may be missing.');
}

export default envLoaded; 