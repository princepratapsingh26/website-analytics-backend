// skeleton - run only after wiring tests and a test DB
const request = require('supertest');
const app = require('../src/app');

describe('Auth', () => {
  it('registers an app', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test App',
      owner_email: 'test@example.com'
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('apiKey');
  });
});
