const express = require('express');
const router = express.Router();
const { prisma } = require('../config/database.Config');
const { redis } = require('../lib/rateLimiter');
const logger = require('../config/logger');

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Check API and dependency health
 *     tags: [Health]
 *     security: []
 *     responses:
 *       200:
 *         description: API, database, and Redis are healthy
 *       503:
 *         description: One or more dependencies are degraded
 */
router.get('/health', async (req, res) => {
    const checks = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: {
            database: 'unknown',
            redis: 'unknown',
        },
    };

    await Promise.all([
        (async () => {
            const databaseStart = Date.now();
            try {
                await prisma.$queryRaw`SELECT 1`;
                checks.services.database = 'ok';
            } catch (err) {
                checks.status = 'degraded';
                checks.services.database = 'error';
                logger.error({ err }, 'health check: database unreachable');
            } finally {
                logger.info({
                    duration: `${Date.now() - databaseStart}ms`,
                }, 'health check: database query completed');
            }
        })(),
        (async () => {
            const redisStart = Date.now();
            try {
                await redis.ping();
                checks.services.redis = 'ok';
            } catch (err) {
                checks.status = 'degraded';
                checks.services.redis = 'error';
                logger.error({ err }, 'health check: Redis unreachable');
            } finally {
                logger.info({
                    duration: `${Date.now() - redisStart}ms`,
                }, 'health check: Redis ping completed');
            }
        })(),
    ]);

    const statusCode = checks.status === 'ok' ? 200 : 503;
    res.status(statusCode).json(checks);
});

module.exports = router;