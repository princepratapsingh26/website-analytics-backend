const Redis = require('ioredis');
const { redisUrl } = require('../config');
const redis = new Redis(redisUrl);
const { rateLimitPerMin } = require('../config');

const WINDOW_SECONDS = 60;

module.exports = async function rateLimiter(req, res, next) {
  try {
    // require req.apiKey set by apiKeyAuth
    const apiKeyId = req.apiKey && req.apiKey.id;
    if (!apiKeyId) return res.status(401).json({ error: 'Missing API key context' });

    const window = Math.floor(Date.now() / 1000 / WINDOW_SECONDS);
    const key = `rl:${apiKeyId}:${window}`;
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, WINDOW_SECONDS);
    }
    if (current > rateLimitPerMin) {
      return res.status(429).json({ error: 'Rate limit exceeded' });
    }
    next();
  } catch (err) {
    next(err);
  }
};
