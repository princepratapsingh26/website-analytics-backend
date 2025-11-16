const request = require('supertest');
const app = require('../src/app');

describe('Analytics', () => {
  it('returns 401 without api key for collect', async () => {
    const res = await request(app).post('/api/analytics/collect').send({ });
    expect(res.statusCode).toBe(401);
  });
});
