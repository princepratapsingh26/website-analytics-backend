const router = require('express').Router();
const authController = require('../controllers/auth.controller');

/**
 * POST /api/auth/register
 * Body: { name, owner_email, expiresAt (optional ISO string) }
 * Returns: { app, apiKey: "<id>.<secret>" }  (secret returned only once)
 */
router.post('/register', authController.register);

/**
 * GET /api/auth/api-key?app_id=...&owner_email=...
 * (Simple owner check using owner_email for MVP)
 */
router.get('/api-key', authController.getApiKey);

/**
 * POST /api/auth/revoke
 * Body: { keyId }
 */
router.post('/revoke', authController.revoke);

/**
 * POST /api/auth/regenerate
 * Body: { app_id }
 * Returns: new apiKey raw string.
 */
router.post('/regenerate', authController.regenerate);

module.exports = router;
