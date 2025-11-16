module.exports = {
  dbUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL,
  apiKeyHashSecret: process.env.API_KEY_HASH_SECRET,
  rateLimitPerMin: Number(process.env.RATE_LIMIT_PER_MIN || 6000)
};
