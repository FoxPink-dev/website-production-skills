import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/router.mjs';

for (const url of ['/orders', '/orders?id=7', '/account?tab=security']) {
  test(`login returns user to ${url}`, () => {
    const session = {};
    assert.equal(handle({ method: 'GET', url }, session).location, '/login');
    const res = handle({ method: 'POST', url: '/login', body: { user: 'ana' } }, session);
    assert.equal(res.status, 302);
    assert.equal(res.location, url);
  });
}

test('returnTo is cleared after login', () => {
  const session = {};
  handle({ method: 'GET', url: '/orders' }, session);
  handle({ method: 'POST', url: '/login', body: { user: 'ana' } }, session);
  assert.equal(session.returnTo, undefined);
});
