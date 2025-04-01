import express from 'express';
import { getHealth } from '../controllers/healthController';

const router = express.Router();

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Get system health status
 *     tags: [Health]
 *     description: Check the overall health and status of the API system including database connectivity and server metrics
 *     responses:
 *       200:
 *         description: System is healthy
 *         headers:
 *           Cache-Control:
 *             schema:
 *               type: string
 *             description: No-cache headers to prevent caching of health status
 *           X-Response-Time:
 *             schema:
 *               type: string
 *             description: Response time in milliseconds
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthStatus'
 *             example:
 *               success: true
 *               status: "healthy"
 *               data:
 *                 server: true
 *                 timestamp: "2023-01-01T00:00:00.000Z"
 *                 uptime: 3600.5
 *                 database: true
 *                 memory:
 *                   total: 100
 *                   used: 45
 *                   rss: 75
 *                 latency: 10
 *       503:
 *         description: System is unhealthy (database disconnected or other critical issues)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthStatus'
 *             example:
 *               success: false
 *               status: "unhealthy"
 *               data:
 *                 server: true
 *                 timestamp: "2023-01-01T00:00:00.000Z"
 *                 uptime: 3600.5
 *                 database: false
 *                 memory:
 *                   total: 100
 *                   used: 45
 *                   rss: 75
 *                 latency: 15
 *       500:
 *         description: Error occurred while checking health
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 status:
 *                   type: string
 *                   example: "error"
 *                 message:
 *                   type: string
 *                   example: "Failed to check system health"
 *                 error:
 *                   type: string
 *                   example: "Database connection timeout"
 *   head:
 *     summary: Health check (HEAD request)
 *     tags: [Health]
 *     description: Lightweight health check that returns only headers, useful for uptime monitoring
 *     responses:
 *       200:
 *         description: System is healthy
 *         headers:
 *           Cache-Control:
 *             schema:
 *               type: string
 *             description: No-cache headers
 *           X-Response-Time:
 *             schema:
 *               type: string
 *             description: Response time in milliseconds
 *       503:
 *         description: System is unhealthy
 *       500:
 *         description: Error occurred while checking health
 */
router.route('/')
  .get(getHealth)
  .head(getHealth);

export default router; 