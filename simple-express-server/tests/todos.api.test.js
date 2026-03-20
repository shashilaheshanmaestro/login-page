'use strict';

const request = require('supertest');
const app = require('../src/app');
const store = require('../src/todos');

beforeEach(() => {
  store.reset();
});

// ---------------------------------------------------------------------------
// GET /todos
// ---------------------------------------------------------------------------
describe('GET /todos', () => {
  test('returns 200 and an empty array when no todos exist', async () => {
    const res = await request(app).get('/todos');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns all todos', async () => {
    store.create('First');
    store.create('Second');
    const res = await request(app).get('/todos');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// GET /todos/:id
// ---------------------------------------------------------------------------
describe('GET /todos/:id', () => {
  test('returns 200 and the todo when found', async () => {
    const todo = store.create('Find me');
    const res = await request(app).get(`/todos/${todo.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: todo.id, title: 'Find me' });
  });

  test('returns 404 when todo does not exist', async () => {
    const res = await request(app).get('/todos/9999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when id is not a number', async () => {
    const res = await request(app).get('/todos/abc');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

// ---------------------------------------------------------------------------
// POST /todos
// ---------------------------------------------------------------------------
describe('POST /todos', () => {
  test('creates a todo and returns 201', async () => {
    const res = await request(app)
      .post('/todos')
      .send({ title: 'New task' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      title: 'New task',
      completed: false,
      createdAt: expect.any(String),
    });
  });

  test('returns 400 when title is missing', async () => {
    const res = await request(app).post('/todos').send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when title is empty string', async () => {
    const res = await request(app).post('/todos').send({ title: '   ' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when title is not a string', async () => {
    const res = await request(app).post('/todos').send({ title: 123 });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('trims whitespace from title', async () => {
    const res = await request(app).post('/todos').send({ title: '  Trimmed  ' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Trimmed');
  });
});

// ---------------------------------------------------------------------------
// PUT /todos/:id
// ---------------------------------------------------------------------------
describe('PUT /todos/:id', () => {
  test('updates title and returns 200', async () => {
    const todo = store.create('Old');
    const res = await request(app)
      .put(`/todos/${todo.id}`)
      .send({ title: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated');
  });

  test('updates completed flag', async () => {
    const todo = store.create('Task');
    const res = await request(app)
      .put(`/todos/${todo.id}`)
      .send({ completed: true });
    expect(res.status).toBe(200);
    expect(res.body.completed).toBe(true);
  });

  test('returns 404 when todo does not exist', async () => {
    const res = await request(app)
      .put('/todos/9999')
      .send({ title: 'Ghost' });
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when no fields are provided', async () => {
    const todo = store.create('Task');
    const res = await request(app).put(`/todos/${todo.id}`).send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when title is empty string', async () => {
    const todo = store.create('Task');
    const res = await request(app)
      .put(`/todos/${todo.id}`)
      .send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when completed is not boolean', async () => {
    const todo = store.create('Task');
    const res = await request(app)
      .put(`/todos/${todo.id}`)
      .send({ completed: 'yes' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when id is not a number', async () => {
    const res = await request(app).put('/todos/abc').send({ title: 'X' });
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// DELETE /todos/:id
// ---------------------------------------------------------------------------
describe('DELETE /todos/:id', () => {
  test('deletes a todo and returns 204', async () => {
    const todo = store.create('Remove me');
    const res = await request(app).delete(`/todos/${todo.id}`);
    expect(res.status).toBe(204);
  });

  test('returns 404 when todo does not exist', async () => {
    const res = await request(app).delete('/todos/9999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when id is not a number', async () => {
    const res = await request(app).delete('/todos/abc');
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// 404 for unknown routes
// ---------------------------------------------------------------------------
describe('Unknown routes', () => {
  test('returns 404 for unmatched routes', async () => {
    const res = await request(app).get('/unknown');
    expect(res.status).toBe(404);
  });
});
