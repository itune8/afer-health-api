# Afer Health Api

A Node.js and TypeScript application with MongoDB integration, configured for both development and production environments.

## Features

- Node.js with TypeScript
- MongoDB integration with Mongoose
- Environment-based configuration
- Express API with middleware setup
- JWT authentication
- API versioning (v1 and v2)
- Development and production environment support
- Multiple API versions (v1 and v2)
- Authentication with JWT (access and refresh tokens)
- Role-based authorization

## Prerequisites

- Node.js (v14+)
- MongoDB (local or remote instance)

## Setup

1. Clone the repository
2. Install dependencies

```bash
npm install
```

3. Create a `.env` file in the root directory with your environment variables:

```
# Server Configuration
PORT=3000
NODE_ENV=development
API_VERSION=v1

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/url

# Security
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_EXPIRATION=7d
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d

# Logging
LOG_LEVEL=debug
```

## Development

Start the development server with:

```bash
npm run dev
```

This will start the server with hot-reloading enabled.

## Production

Build the project for production:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

For production-specific environment settings:

```bash
npm run prod
```

## API Versioning

The application supports multiple API versions:

### API v1 (Default)
- Basic functionality
- Standard CRUD operations
- JWT authentication

Example endpoints:
- `GET /api/v1/status` - Get API v1 status
- `POST /api/v1/auth/login` - Login with email and password
- `GET /api/v1/users` - Get all users (admin only)

### API v2
- Enhanced functionality
- Improved responses
- Advanced filtering and pagination

Example endpoints:
- `GET /api/v2/status` - Get API v2 status
- `GET /api/v2/users?page=1&limit=10&role=admin` - Get users with filtering and pagination
- `POST /api/v2/users` - Create user with enhanced validation

### API Version Info
- `GET /api` - Get information about available API versions

## API Endpoints

### Authentication (v1 & v2)

- `POST /api/v1/auth/login` - Login with email and password
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `POST /api/v1/auth/logout` - Logout (requires authentication)
- `GET /api/v1/auth/me` - Get current user details (requires authentication)

### Users (v1)

- `GET /api/v1/users` - Get all users (requires admin role)
- `POST /api/v1/users` - Create a new user (requires admin role)
- `GET /api/v1/users/:id` - Get a specific user (requires admin role)
- `GET /api/v1/users/find` - Find users by name, email, or role (requires admin role)

### Users (v2)

- `GET /api/v2/users` - Get users with pagination and filtering (requires admin role)
- `POST /api/v2/users` - Create a user with enhanced validation (requires admin role)
- `GET /api/v2/users/:id` - Get a specific user with enhanced data (requires admin role)
- `GET /api/v2/users/find` - Find users with advanced filtering, sorting, and pagination (requires admin role)

## Authentication Flow

1. Login with email/password to get access token and refresh token
2. Use access token for API requests (valid for 15 minutes by default)
3. When access token expires, use refresh token to get a new access token
4. Logout to invalidate both tokens

## Environment Configuration

The application supports multiple environments:

- `development` - Used during local development
- `production` - Used in production deployments

The configuration for each environment is defined in `src/config/env/`.

## Project Structure

```
├── src/
│   ├── api/           # API version management
│   │   ├── index.ts   # API routes entry point
│   │   ├── v1/        # API version 1
│   │   │   └── routes/ # v1 routes
│   │   └── v2/        # API version 2
│   │       ├── controllers/ # v2 controllers 
│   │       └── routes/ # v2 routes
│   ├── config/        # Application configuration
│   │   ├── env/       # Environment-specific configs
│   │   └── index.ts   # Config loader
│   ├── controllers/   # Route controllers (v1)
│   │   ├── authController.ts  # Authentication controller
│   │   └── userController.ts  # User controller
│   ├── db/            # Database connection
│   ├── middleware/    # Express middleware
│   │   ├── auth.ts    # Authentication middleware
│   │   ├── logger.ts  # Custom logger
│   │   └── apiVersion.ts # API versioning middleware
│   ├── models/        # Database models
│   │   ├── User.ts    # User model
│   │   └── Token.ts   # Token model for refresh tokens
│   ├── routes/        # API routes (v1)
│   │   ├── authRoutes.ts # Authentication routes
│   │   └── userRoutes.ts # User routes
│   ├── types/         # TypeScript type definitions
│   └── index.ts       # App entry point
├── .env               # Environment variables
├── package.json       # Dependencies and scripts
└── tsconfig.json      # TypeScript configuration
```

## License

ISC 