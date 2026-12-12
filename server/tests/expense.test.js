const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterEach(async () => {
  await Expense.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const sample = { title: 'Lunch', amount: 250, category: 'Food' };

describe('Expense API', () => {
  test('creates an expense', async () => {
    const res = await request(app).post('/api/expenses').send(sample);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Lunch');
    expect(await Expense.countDocuments()).toBe(1);
  });

  test('rejects invalid amount', async () => {
    const res = await request(app).post('/api/expenses').send({ ...sample, amount: -5 });
    expect(res.status).toBe(400);
    expect(res.body.details).toContain('Amount must be greater than 0');
  });

  test('rejects missing title', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: 10 });
    expect(res.status).toBe(400);
  });

  test('lists and filters by category', async () => {
    await Expense.create([sample, { title: 'Bus', amount: 40, category: 'Travel' }]);
    const all = await request(app).get('/api/expenses');
    expect(all.body).toHaveLength(2);
    const food = await request(app).get('/api/expenses?category=Food');
    expect(food.body).toHaveLength(1);
  });

  test('updates an expense', async () => {
    const e = await Expense.create(sample);
    const res = await request(app).put(`/api/expenses/${e._id}`).send({ amount: 300 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(300);
    expect(res.body.title).toBe('Lunch'); // untouched field preserved
  });

  test('deletes an expense and returns 404 for missing one', async () => {
    const e = await Expense.create(sample);
    expect((await request(app).delete(`/api/expenses/${e._id}`)).status).toBe(200);
    expect((await request(app).delete(`/api/expenses/${e._id}`)).status).toBe(404);
  });

  test('returns 400 for malformed id', async () => {
    const res = await request(app).delete('/api/expenses/not-an-id');
    expect(res.status).toBe(400);
  });

  test('summary totals by category', async () => {
    await Expense.create([sample, { title: 'Dinner', amount: 150, category: 'Food' }, { title: 'Bus', amount: 50, category: 'Travel' }]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.total).toBe(450);
    expect(res.body.byCategory[0]).toMatchObject({ category: 'Food', total: 400, count: 2 });
  });
});
