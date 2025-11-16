const db = require('../models/db');

/**
 * eventSummary({ event, startDate, endDate, app_id })
 */
async function eventSummary({ event, startDate, endDate, app_id }) {
  // Build query dynamically with parameters
  const params = [];
  const where = [];
  let idx = 1;

  if (event) {
    where.push(`event = $${idx++}`);
    params.push(event);
  }
  if (startDate) {
    where.push(`timestamp >= $${idx++}`);
    params.push(new Date(startDate).toISOString());
  }
  if (endDate) {
    // include end of day
    const d = new Date(endDate);
    d.setUTCHours(23, 59, 59, 999);
    where.push(`timestamp <= $${idx++}`);
    params.push(d.toISOString());
  }
  if (app_id) {
    where.push(`app_id = $${idx++}`);
    params.push(app_id);
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const q = `
    SELECT
      COUNT(*)::bigint AS count,
      COUNT(DISTINCT user_id) AS unique_users,
      SUM(CASE WHEN device = 'mobile' THEN 1 ELSE 0 END) AS mobile,
      SUM(CASE WHEN device = 'desktop' THEN 1 ELSE 0 END) AS desktop
    FROM events
    ${whereClause}
  `;

  const { rows } = await db.query(q, params);
  const r = rows[0] || { count: 0, unique_users: 0, mobile: 0, desktop: 0 };

  return {
    event: event || 'all',
    count: Number(r.count || 0),
    uniqueUsers: Number(r.unique_users || 0),
    deviceData: {
      mobile: Number(r.mobile || 0),
      desktop: Number(r.desktop || 0)
    }
  };
}

/**
 * userStats(userId, app_id)
 */
async function userStats(userId, app_id) {
  const params = [userId];
  let idx = 2;
  let appFilter = '';
  if (app_id) {
    appFilter = `AND app_id = $${idx++}`;
    params.push(app_id);
  }

  const q = `
    SELECT
      COUNT(*)::bigint AS total_events,
      MAX(ip_address) as ip_address,
      MAX(metadata->>'browser') as browser,
      MAX(metadata->>'os') as os
    FROM events
    WHERE user_id = $1
    ${appFilter}
  `;

  const { rows } = await db.query(q, params);
  const r = rows[0] || { total_events: 0 };

  // Also fetch recent events list (last 5)
  const recentQ = `
    SELECT event, url, device, timestamp
    FROM events
    WHERE user_id = $1
    ${appFilter}
    ORDER BY timestamp DESC
    LIMIT 5
  `;
  const recentRes = await db.query(recentQ, [userId, ...(app_id ? [app_id] : [])]);

  return {
    userId,
    totalEvents: Number(r.total_events || 0),
    deviceDetails: {
      browser: r.browser || null,
      os: r.os || null
    },
    ipAddress: r.ip_address || null,
    recentEvents: recentRes.rows || []
  };
}

module.exports = {
  eventSummary,
  userStats
};
