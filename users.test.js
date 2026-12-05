const request = require('supertest');
const { randomUUID } = require('crypto');
const app = require('../src/app');
const { pool, initDb } = require('../src/db');

const testUser = {
  name: 'Test User',
  email: `integration.${randomUUID()}@example.com`,
  password: 'secret123',
};

let databaseReady = false;

beforeAll(async () => {
  await initDb();
  databaseReady = true;
});

afterEach(async () => {
  if (databaseReady) {
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
  }
});

afterAll(async () => {
  await pool.end();
});

describe('POST /users', () => {
  test('creates a user and stores it in the database', async () => {
    const res = await request(app).post('/users').send(testUser);

    // API response
    expect(res.status).toBe(201);
    expect(res.body.email).toBe(testUser.email);
    expect(res.body.name).toBe(testUser.name);
    expect(res.body.id).toBeDefined();

    // Verify it is really stored in PostgreSQL
    const { rows } = await pool.query(
      'SELECT id, name, email, password FROM users WHERE email = $1',
      [testUser.email]
    );
    expect(rows.length).toBe(1);
    expect(rows[0].name).toBe(testUser.name);
    expect(rows[0].password).not.toBe(testUser.password); // password is hashed
  });

  test('returns 400 when required fields are missing', async () => {
    const res = await request(app).post('/users').send({ email: 'x@example.com' });
    expect(res.status).toBe(400);
  });
});