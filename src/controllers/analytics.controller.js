const eventService = require('../services/event.service');
const analyticsService = require('../services/analytics.service');
const { validateEventPayload } = require('../utils/validator');

exports.collect = async (req, res, next) => {
  try {
    const payload = req.body;
    // Validate payload
    const { error } = validateEventPayload(payload);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const appId = req.apiKey.app_id;
    await eventService.insertEvent(appId, payload);
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
};

exports.eventSummary = async (req, res, next) => {
  try {
    const q = req.query;
    const data = await analyticsService.eventSummary(q);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.userStats = async (req, res, next) => {
  try {
    const { userId, app_id } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId query param required' });
    const data = await analyticsService.userStats(userId, app_id);
    res.json(data);
  } catch (err) {
    next(err);
  }
};
