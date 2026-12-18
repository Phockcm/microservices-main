import { test } from 'node:test';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:8080/api/';
const request = (path, options = {}) => fetch(base + path, { signal: AbortSignal.timeout(8000), ...options });

test('Gateway discovers driver-service directly and through assignment-service', async () => {
  for (const path of ['drivers/instance', 'test/driver']) {
    const response = await request(path);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /^Driver Service - Port [1-9]\d+$/);
  }
});

test('The message comes from the running Config Server', async () => {
  const config = await (await fetch('http://127.0.0.1:8888/driver-service/default')).json();
  const expected = config.propertySources.find(item => item.source['app.message']).source['app.message'];
  assert.equal(await (await request('drivers/message')).text(), expected);
});

test('Guest cannot list business records or impersonate a customer', async () => {
  for (const path of ['drivers','vehicles','deliveries','assignments','customers','payments']) {
    const response = await request(path, { headers: { 'X-Account-Id': '1' } });
    assert.equal(response.status, 401, path);
  }
});

test('Gateway accepts the frontend origin and blocks unrelated origins', async () => {
  const preflight = origin => request('deliveries', { method: 'OPTIONS',
    headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' } });
  assert.equal((await preflight('http://localhost:5173')).status, 200);
  assert.equal((await preflight('https://invalid.example')).status, 403);
});
