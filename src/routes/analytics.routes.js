const router = require('express').Router();
const analyticsController = require('../controllers/analytics.controller');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const rateLimiter = require('../middleware/rateLimiter');

/**
 * POST /api/analytics/collect
 * Body: event payload
 * Header: x-api-key: <id>.<secret>
 */
router.post('/collect', apiKeyAuth, rateLimiter, analyticsController.collect);

/**
 * GET /api/analytics/event-summary
 * Query: event, startDate, endDate, app_id (optional)
 */
router.get('/event-summary', analyticsController.eventSummary);

/**
 * GET /api/analytics/user-stats?userId=...
 */
router.get('/user-stats', analyticsController.userStats);

module.exports = router;
