import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Item } from '../src/models/Item.js';
import { ItemService } from '../src/services/ItemService.js';

function makeTestApp() {
  const inserted = [];
  const repository = {
    async create(data) {
      inserted.push(data);
      return new Item({ id: inserted.length, ...data });
    },
  };
  const app = createApp({ itemService: new ItemService(repository) });
  return { app, inserted };
}

test('creates an item and trims outer whitespace from its name', async () => {
  const { app, inserted } = makeTestApp();

  const response = await request(app)
    .post('/api/items')
    .send({ name: '  Wool blanket  ', quantity: 4 });

  assert.equal(response.status, 201);
  assert.deepEqual(response.body.item, { id: 1, name: 'Wool blanket', quantity: 4 });
  assert.deepEqual(inserted, [{ name: 'Wool blanket', quantity: 4 }]);
});

test('rejects a whitespace-only name before repository insert', async () => {
  const { app, inserted } = makeTestApp();

  const response = await request(app)
    .post('/api/items')
    .send({ name: '   ', quantity: 4 });

  assert.equal(response.status, 400);
  assert.equal(response.body.error.code, 'INVALID_ITEM');
  assert.match(response.body.error.details[0].message, /cannot be empty/i);
  assert.deepEqual(inserted, []);
});

test('rejects zero and fractional quantities before repository insert', async (t) => {
  for (const quantity of [0, 2.5]) {
    await t.test(`quantity ${quantity}`, async () => {
      const { app, inserted } = makeTestApp();

      const response = await request(app)
        .post('/api/items')
        .send({ name: 'Rejected Probe', quantity });

      assert.equal(response.status, 400);
      assert.equal(response.body.error.code, 'INVALID_ITEM');
      assert.equal(inserted.length, 0);
    });
  }
});

test('rejects a string quantity instead of coercing it', async () => {
  const { app, inserted } = makeTestApp();

  const response = await request(app)
    .post('/api/items')
    .send({ name: 'Wool blanket', quantity: '4' });

  assert.equal(response.status, 400);
  assert.equal(response.body.error.code, 'INVALID_ITEM');
  assert.deepEqual(inserted, []);
});

test('rejects a null JSON body with an invalid JSON response', async () => {
  const { app, inserted } = makeTestApp();

  const response = await request(app)
    .post('/api/items')
    .set('Content-Type', 'application/json')
    .send('null');

  assert.equal(response.status, 400);
  assert.equal(response.body.error.code, 'INVALID_JSON');
  assert.deepEqual(inserted, []);
});

test('rejects values that exceed the SQL column limits before repository insert', async (t) => {
  const cases = [
    { name: 'x'.repeat(256), quantity: 1 },
    { name: 'Wool blanket', quantity: 4294967296 },
  ];

  for (const item of cases) {
    await t.test('oversized item fields', async () => {
      const { app, inserted } = makeTestApp();
      const response = await request(app).post('/api/items').send(item);

      assert.equal(response.status, 400);
      assert.equal(response.body.error.code, 'INVALID_ITEM');
      assert.deepEqual(inserted, []);
    });
  }
});
