const db = require('../models/db');
const { v4: uuidv4 } = require('uuid');
const { createSecret, hashSecret } = require('../utils/hash');

/**
 * createApiKey(appId, expiresAt) -> returns { keyId, rawKey }
 * rawKey is keyId.secret (client stores it)
 */
async function createApiKey(appId, expiresAt = null) {
  const keyId = uuidv4();
  const secret = createSecret();
  const hashed = hashSecret(secret);

  const query = `INSERT INTO api_keys (id, app_id, api_key_hash, expires_at) VALUES ($1,$2,$3,$4)`;
  await db.query(query, [keyId, appId, hashed, expiresAt]);

  const rawKey = `${keyId}.${secret}`;
  return { keyId, rawKey };
}

async function listKeysForApp(appId) {
  const { rows } = await db.query(`SELECT id, created_at, expires_at, revoked FROM api_keys WHERE app_id=$1`, [appId]);
  return rows;
}

async function revokeKey(keyId) {
  await db.query(`UPDATE api_keys SET revoked = true WHERE id = $1`, [keyId]);
}

async function revokeKeysForApp(appId) {
  await db.query(`UPDATE api_keys SET revoked = true WHERE app_id = $1`, [appId]);
}

/**
 * findKeyById(keyId) -> returns row or null
 */
async function findKeyById(keyId) {
  const { rows } = await db.query(`SELECT * FROM api_keys WHERE id=$1`, [keyId]);
  return rows[0] || null;
}

module.exports = {
  createApiKey,
  listKeysForApp,
  revokeKey,
  revokeKeysForApp,
  findKeyById
};
