const apiKeyService = require('../services/apiKey.service');
const db = require('../models/db');

exports.register = async (req, res, next) => {
  try {
    const { name, owner_email, expiresAt } = req.body;
    if (!name || !owner_email) return res.status(400).json({ error: 'name and owner_email required' });

    // Create app row
    const insertApp = await db.query(
      `INSERT INTO apps (name, owner_email) VALUES ($1,$2) RETURNING *`,
      [name, owner_email]
    );
    const app = insertApp.rows[0];

    // Create API key
    const { keyId, rawKey } = await apiKeyService.createApiKey(app.id, expiresAt || null);

    res.status(201).json({
      message: 'App created',
      app,
      apiKey: rawKey, // rawKey must be stored securely by caller; shown only once
      keyId
    });
  } catch (err) {
    next(err);
  }
};

exports.getApiKey = async (req, res, next) => {
  try {
    const { app_id, owner_email } = req.query;
    if (!app_id || !owner_email) return res.status(400).json({ error: 'app_id and owner_email required' });

    const { rows } = await db.query(`SELECT * FROM apps WHERE id=$1`, [app_id]);
    if (!rows.length) return res.status(404).json({ error: 'app not found' });

    const app = rows[0];
    if (app.owner_email !== owner_email) return res.status(403).json({ error: 'owner_email mismatch' });

    const keys = await apiKeyService.listKeysForApp(app_id);
    // For security, return key metadata but not raw secret
    res.json({ app, keys });
  } catch (err) {
    next(err);
  }
};

exports.revoke = async (req, res, next) => {
  try {
    const { keyId } = req.body;
    if (!keyId) return res.status(400).json({ error: 'keyId required' });
    await apiKeyService.revokeKey(keyId);
    res.json({ ok: true, message: 'Key revoked' });
  } catch (err) {
    next(err);
  }
};

exports.regenerate = async (req, res, next) => {
  try {
    const { app_id } = req.body;
    if (!app_id) return res.status(400).json({ error: 'app_id required' });
    // Revoke all existing keys for app (or you can revoke individual) - here we revoke and create a new
    await apiKeyService.revokeKeysForApp(app_id);
    const { rawKey } = await apiKeyService.createApiKey(app_id, null);
    res.json({ apiKey: rawKey });
  } catch (err) {
    next(err);
  }
};
