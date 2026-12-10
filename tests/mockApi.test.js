import test from 'node:test';
import assert from 'node:assert/strict';
import { createMockApi } from '../src/lib/mockApi.js';

const fixture = { events: [{ event_id: 1, event_name: 'A gathering' }], categories: [{ category_id: 1, category_name: 'Music' }] };

test('mock resources return paginated response shapes and protect stored records from mutation', async () => {
  const mock = createMockApi(fixture);
  const response = await mock.resources.events.list();
  assert.equal(response.count, 1);
  assert.equal(response.results[0].event_name, 'A gathering');
  response.results[0].event_name = 'Changed outside the mock';
  assert.equal((await mock.resources.events.get(1)).event_name, 'A gathering');
});

test('mock resources support create, partial update, replace, and delete', async () => {
  const mock = createMockApi(fixture);
  const created = await mock.resources.events.create({ event_name: 'New gathering', event_status: 'Planned' });
  assert.equal(created.event_id, 2);
  assert.equal((await mock.resources.events.update(2, { event_status: 'Published' })).event_name, 'New gathering');
  assert.deepEqual(await mock.resources.events.replace(2, { event_name: 'Replaced' }), { event_name: 'Replaced', event_id: 2 });
  assert.equal(await mock.resources.events.remove(2), null);
  assert.equal((await mock.resources.events.list()).count, 1);
});

test('mock resources persist changes and can reset to their initial seed', async () => {
  const data = new Map();
  const storage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const first = createMockApi(fixture, { storage, storageKey: 'test-seed' });
  await first.resources.events.create({ event_name: 'Stored gathering' });
  const second = createMockApi(fixture, { storage, storageKey: 'test-seed' });
  assert.equal((await second.resources.events.list()).count, 2);
  second.reset();
  assert.equal((await second.resources.events.list()).count, 1);
});

test('mock resources report missing identifiers as 404 errors', async () => {
  const mock = createMockApi(fixture);
  await assert.rejects(mock.resources.events.get(99), { status: 404 });
  await assert.rejects(mock.resources.events.remove(99), { status: 404 });
});
