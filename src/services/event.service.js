const db = require('../models/db');

async function insertEvent(app_id, payload) {
  const {
    event,
    url,
    referrer,
    device,
    ipAddress,
    timestamp,
    metadata,
    userId
  } = payload;

  // Basic normalization
  const ts = timestamp ? new Date(timestamp).toISOString() : new Date().toISOString();

  const q = `
    INSERT INTO events (app_id, event, url, referrer, device, ip_address, user_id, timestamp, metadata)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
  `;
  await db.query(q, [app_id, event, url, referrer, device, ipAddress, userId || null, ts, metadata || {}]);
}

module.exports = {
  insertEvent
};
