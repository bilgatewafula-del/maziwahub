// Task 5a: automated tests for POST /api/deliveries (Jest + Supertest)
require('dotenv').config();
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const db = require('../src/config/db');

// A clerk token made directly, so the tests do not depend on the login route
const clerkToken = jwt.sign({ id: 1, role: 'clerk', farmerId: null }, process.env.JWT_SECRET, { expiresIn: '1h' });
const auth = { Authorization: `Bearer ${clerkToken}` };

let createdIds = [];

afterAll(async () => {
  // remove the test deliveries we created, then close the database connection
  for (const id of createdIds) {
    await db.query('DELETE FROM deliveries WHERE delivery_id = ?', [id]);
  }
  await db.end();
});

describe('POST /api/deliveries', () => {
  test('1. saves a correct delivery and returns 201', async () => {
    const res = await request(app).post('/api/deliveries').set(auth).send({ farmerId: 12, litres: 20 });
    expect(res.statusCode).toBe(201);
    expect(res.body.deliveryId).toBeDefined();
    createdIds.push(res.body.deliveryId);
  });

  test('2. missing litres returns 400 with a clear message', async () => {
    const res = await request(app).post('/api/deliveries').set(auth).send({ farmerId: 12 });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/litres/);
  });

  test('3. a request without a token returns 401', async () => {
    const res = await request(app).post('/api/deliveries').send({ farmerId: 12, litres: 20 });
    expect(res.statusCode).toBe(401);
  });

  test('4. a farmer that does not exist returns 404', async () => {
    const res = await request(app).post('/api/deliveries').set(auth).send({ farmerId: 9999, litres: 20 });
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe('Farmer not found');
  });

  test('5. negative litres returns 400', async () => {
    const res = await request(app).post('/api/deliveries').set(auth).send({ farmerId: 12, litres: -5 });
    expect(res.statusCode).toBe(400);
  });
});
