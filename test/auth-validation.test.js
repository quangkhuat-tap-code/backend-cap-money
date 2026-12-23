const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { start, stop, call, makeToken } = require('../test-support/api');

before(async () => {
  await start();
});

after(async () => {
  await stop();
});

test('auth endpoints reject invalid input before querying the database', async t => {
  const token = makeToken();
  const cases = [
    ['register rejects an empty full name', 'POST', '/api/auth/register', { full_name: ' ', email: 'trung@example.com', password: 'secret1' }, undefined, 'Vui lòng nhập họ tên (tối đa 100 ký tự)'],
    ['register rejects an invalid email', 'POST', '/api/auth/register', { full_name: 'Trung', email: 'abc', password: 'secret1' }, undefined, 'Email không hợp lệ'],
    ['register rejects a short password', 'POST', '/api/auth/register', { full_name: 'Trung', email: 'trung@example.com', password: '12345' }, undefined, 'Mật khẩu phải từ 6 đến 72 ký tự'],
    ['register rejects a long password', 'POST', '/api/auth/register', { full_name: 'Trung', email: 'trung@example.com', password: 'a'.repeat(73) }, undefined, 'Mật khẩu phải từ 6 đến 72 ký tự'],
    ['login rejects missing credentials', 'POST', '/api/auth/login', {}, undefined, 'Vui lòng nhập email và mật khẩu'],
    ['password change requires the current password', 'PUT', '/api/auth/password', { new_password: 'newpass1' }, token, 'Vui lòng nhập mật khẩu hiện tại'],
    ['password change rejects a short new password', 'PUT', '/api/auth/password', { current_password: 'oldpass1', new_password: '123' }, token, 'Mật khẩu phải từ 6 đến 72 ký tự'],
    ['password change rejects the same password', 'PUT', '/api/auth/password', { current_password: 'samepass1', new_password: 'samepass1' }, token, 'Mật khẩu mới phải khác mật khẩu hiện tại']
  ];

  for (const [name, method, path, body, authToken, message] of cases) {
    await t.test(name, async () => {
      const response = await call(method, path, { body, token: authToken });
      assert.strictEqual(response.status, 400);
      assert.strictEqual(response.json.success, false);
      assert.strictEqual(response.json.message, message);
    });
  }
});
