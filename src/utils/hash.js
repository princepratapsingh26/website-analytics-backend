const crypto = require('crypto');
const { apiKeyHashSecret } = require('../config');

/**
 * createSecret() -> returns a cryptographically secure random secret (base64url)
 */
function createSecret() {
  return crypto.randomBytes(32).toString('base64url');
}

/**
 * hashSecret(secret) -> returns hmac-sha256(secret, API_KEY_HASH_SECRET)
 */
function hashSecret(secret) {
  return crypto.createHmac('sha256', apiKeyHashSecret).update(secret).digest('hex');
}

/**
 * verifySecret(secret, storedHash)
 */
function verifySecret(secret, storedHash) {
  const computed = hashSecret(secret);
  // constant time comparison
  return crypto.timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(storedHash, 'hex'));
}

module.exports = {
  createSecret,
  hashSecret,
  verifySecret
};
