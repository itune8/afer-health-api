import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import config from './index';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Afer Health API',
      version: '2.0.0',
      description: 'A comprehensive API for the Afer Health application with authentication, user management, and real-time features',
      contact: {
        name: 'HyperBrain Labs Team',
        email: 'hello@hyperbrainlabs.com',
      },
      license: {
        name: 'ISC',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.app.port}`,
        description: 'Development server',
      },
      {
        url: 'https://api.paperdoll.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication',
        },
      },
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'email'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique identifier for the user',
              example: '60d5ecb54b24a1001f2d45a1',
            },
            name: {
              type: 'string',
              description: 'Full name of the user',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address of the user',
              example: 'john.doe@example.com',
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              description: 'Role of the user in the system',
              example: 'user',
            },
            loginType: {
              type: 'string',
              enum: ['email', 'google', 'apple'],
              description: 'Type of login method used',
              example: 'email',
            },
            googleId: {
              type: 'string',
              description: 'Google OAuth ID (if using Google login)',
              example: '1234567890',
            },
            appleId: {
              type: 'string',
              description: 'Apple ID (if using Apple login)',
              example: 'apple.user.12345',
            },
            fcmTokens: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  token: {
                    type: 'string',
                    description: 'FCM token for push notifications',
                  },
                  deviceType: {
                    type: 'string',
                    enum: ['ios', 'android'],
                    description: 'Type of device',
                  },
                },
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'When the user was created',
              example: '2023-01-01T00:00:00Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'When the user was last updated',
              example: '2023-01-01T00:00:00Z',
            },
          },
        },
        UserInput: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              description: 'Full name of the user',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address of the user',
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'Password for the user account',
              example: 'password123',
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              description: 'Role of the user in the system',
              example: 'user',
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address',
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              description: 'Password',
              example: 'password123',
            },
            fcmToken: {
              type: 'string',
              description: 'Optional FCM token for push notifications',
              example: 'fcm-token-12345',
            },
          },
        },
        SocialLoginRequest: {
          type: 'object',
          required: ['idToken'],
          properties: {
            idToken: {
              type: 'string',
              description: 'ID token from social provider (Google/Apple)',
              example: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            name: {
              type: 'string',
              description: 'User name (for Apple login where name might not be in token)',
              example: 'John Doe',
            },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Whether the operation was successful',
              example: true,
            },
            accessToken: {
              type: 'string',
              description: 'JWT access token',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            refreshToken: {
              type: 'string',
              description: 'JWT refresh token',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            user: {
              $ref: '#/components/schemas/User',
            },
          },
        },
        RefreshTokenRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: {
              type: 'string',
              description: 'Refresh token to generate new access token',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
          },
        },
        FCMTokenRequest: {
          type: 'object',
          required: ['token', 'deviceType'],
          properties: {
            token: {
              type: 'string',
              description: 'FCM token for push notifications',
              example: 'fcm-token-12345',
            },
            deviceType: {
              type: 'string',
              enum: ['ios', 'android'],
              description: 'Type of device',
              example: 'ios',
            },
          },
        },
        HealthStatus: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Whether the system is healthy',
              example: true,
            },
            status: {
              type: 'string',
              enum: ['healthy', 'unhealthy', 'error'],
              description: 'Overall health status',
              example: 'healthy',
            },
            data: {
              type: 'object',
              properties: {
                server: {
                  type: 'boolean',
                  description: 'Server status',
                  example: true,
                },
                timestamp: {
                  type: 'string',
                  format: 'date-time',
                  description: 'Current timestamp',
                  example: '2023-01-01T00:00:00Z',
                },
                uptime: {
                  type: 'number',
                  description: 'Server uptime in seconds',
                  example: 3600,
                },
                database: {
                  type: 'boolean',
                  description: 'Database connection status',
                  example: true,
                },
                memory: {
                  type: 'object',
                  properties: {
                    total: {
                      type: 'number',
                      description: 'Total heap memory in MB',
                      example: 100,
                    },
                    used: {
                      type: 'number',
                      description: 'Used heap memory in MB',
                      example: 50,
                    },
                    rss: {
                      type: 'number',
                      description: 'Resident set size in MB',
                      example: 75,
                    },
                  },
                },
                latency: {
                  type: 'number',
                  description: 'Response latency in milliseconds',
                  example: 10,
                },
              },
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Whether the operation was successful',
              example: true,
            },
            message: {
              type: 'string',
              description: 'Success message',
              example: 'Operation completed successfully',
            },
            data: {
              type: 'object',
              description: 'Response data',
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Whether the operation was successful',
              example: false,
            },
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Something went wrong',
            },
          },
        },
        PaginatedUsersResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Whether the operation was successful',
              example: true,
            },
            count: {
              type: 'number',
              description: 'Number of users returned',
              example: 10,
            },
            pagination: {
              type: 'object',
              properties: {
                total: {
                  type: 'number',
                  description: 'Total number of users',
                  example: 100,
                },
                page: {
                  type: 'number',
                  description: 'Current page number',
                  example: 1,
                },
                limit: {
                  type: 'number',
                  description: 'Number of items per page',
                  example: 10,
                },
                pages: {
                  type: 'number',
                  description: 'Total number of pages',
                  example: 10,
                },
              },
            },
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/User',
              },
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization endpoints',
      },
      {
        name: 'Users',
        description: 'User management endpoints',
      },
      {
        name: 'Health',
        description: 'System health and monitoring endpoints',
      },
    ],
  },
  apis: [
    './src/routes/*.ts',
    './src/api/v1/routes/*.ts',
    './src/api/v2/routes/*.ts',
    './src/controllers/*.ts',
    './src/api/v2/controllers/*.ts',
  ],
};

const specs = swaggerJSDoc(options);

export { specs, swaggerUi };