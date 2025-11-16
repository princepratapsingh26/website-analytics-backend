const apiKeyService = require('../services/apiKey.service');
const { verifySecret } = require('../utils/hash');

module.exports = async function apiKeyAuth(req, res, next) {
  try {
    const header = req.header('x-api-key') || req.header('X-API-KEY');
    if (!header) return res.status(401).json({ error: 'Missing API key header' });

    // Expect key format: "<keyId>.<secret>"
    const parts = header.split('.');
    if (parts.length !== 2) return res.status(401).json({ error: 'Invalid API key format' });

    const [keyId, secret] = parts;
    const keyRow = await apiKeyService.findKeyById(keyId);
    if (!keyRow) return res.status(401).json({ error: 'API key not found' });
    if (keyRow.revoked) return res.status(401).json({ error: 'API key revoked' });
    if (keyRow.expires_at && new Date(keyRow.expires_at) < new Date()) return res.status(401).json({ error: 'API key expired' });

    const ok = verifySecret(secret, keyRow.api_key_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid API key' });

    // Attach key/app info for downstream
    req.apiKey = {
      id: keyRow.id,
      app_id: keyRow.app_id
    };

    next();
  } catch (err) {
    next(err);
  }
};
