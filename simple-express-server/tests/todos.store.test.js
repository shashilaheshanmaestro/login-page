'use strict';

const store = require('../src/todos');

beforeEach(() => {
  store.reset();
});

describe('Todo store – create', () => {
  test('creates a todo with correct shape', () => {
    const todo = store.create('Buy milk');
    expect(todo).toMatchObject({
      id: expect.any(Number),
      title: 'Buy milk',
      completed: false,
      createdAt: expect.any(String),
    });
  });

  test('auto-increments ids', () => {
    const a = store.create('First');
    const b = store.create('Second');
    expect(b.id).toBe(a.id + 1);
  });

  test('returns a copy, not the internal reference', () => {
    const todo = store.create('Test');
    todo.title = 'Mutated';
    expect(store.getById(todo.id).title).toBe('Test');
  });
});

describe('Todo store – getAll', () => {
  test('returns empty array when no todos', () => {
    expect(store.getAll()).toEqual([]);
  });

  test('returns all created todos', () => {
    store.create('A');
    store.create('B');
    expect(store.getAll()).toHaveLength(2);
  });
});

describe('Todo store – getById', () => {
  test('returns the correct todo', () => {
    const created = store.create('Find me');
    const found = store.getById(created.id);
    expect(found).toMatchObject({ title: 'Find me' });
  });

  test('returns null for non-existent id', () => {
    expect(store.getById(9999)).toBeNull();
  });
});

describe('Todo store – update', () => {
  test('updates title', () => {
    const todo = store.create('Old title');
    const updated = store.update(todo.id, { title: 'New title' });
    expect(updated.title).toBe('New title');
  });

  test('updates completed flag', () => {
    const todo = store.create('Task');
    const updated = store.update(todo.id, { completed: true });
    expect(updated.completed).toBe(true);
  });

  test('returns null for non-existent id', () => {
    expect(store.update(9999, { title: 'X' })).toBeNull();
  });

  test('persists changes when retrieved again', () => {
    const todo = store.create('Persist me');
    store.update(todo.id, { completed: true });
    expect(store.getById(todo.id).completed).toBe(true);
  });
});

describe('Todo store – remove', () => {
  test('removes an existing todo and returns true', () => {
    const todo = store.create('Delete me');
    expect(store.remove(todo.id)).toBe(true);
    expect(store.getById(todo.id)).toBeNull();
  });

  test('returns false for non-existent id', () => {
    expect(store.remove(9999)).toBe(false);
  });

  test('only removes the targeted todo', () => {
    const a = store.create('Keep');
    const b = store.create('Remove');
    store.remove(b.id);
    expect(store.getAll()).toHaveLength(1);
    expect(store.getById(a.id)).not.toBeNull();
  });
});
