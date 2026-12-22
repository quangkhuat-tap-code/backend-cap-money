const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { start, stop, call, makeToken } = require('../test-support/api');

before(async () => {
  await start();
});

after(async () => {
  await stop();
});

test('GET /api/wallets rejects missing and invalid tokens', async t => {
  const missing = await call('GET', '/api/wallets');
  assert.strictEqual(missing.status, 401);
  assert.strictEqual(missing.json.message, 'Bạn chưa đăng nhập');

  for (const [name, token] of [
    ['malformed token', 'not-a-token'],
    ['token signed with another secret', makeToken({ secret: 'other-secret' })],
    ['expired token', makeToken({ expiresIn: -1 })]
  ]) {
    await t.test(name, async () => {
      const response = await call('GET', '/api/wallets', { token });
      assert.strictEqual(response.status, 401);
      assert.strictEqual(response.json.message, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn');
    });
  }
});
