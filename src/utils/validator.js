const Joi = require('joi');

const eventSchema = Joi.object({
  event: Joi.string().required(),
  url: Joi.string().uri().allow('', null),
  referrer: Joi.string().uri().allow('', null),
  device: Joi.string().required(),
  ipAddress: Joi.string().ip({ version: ['ipv4','ipv6'] }).allow('', null),
  timestamp: Joi.string().isoDate().required(),
  metadata: Joi.object().optional(),
  userId: Joi.string().optional()
});

function validateEventPayload(payload) {
  return eventSchema.validate(payload, { abortEarly: true });
}

module.exports = {
  validateEventPayload
};
