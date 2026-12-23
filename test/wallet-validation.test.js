const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { start, stop, call, makeToken } = require('../test-support/api');

before(async () => {
  await start();
});

after(async () => {
  await stop();
});

test('wallet endpoints reject invalid input before querying the database', async t => {
  const token = makeToken();
  const cases = [
    ['create wallet rejects an empty name', 'POST', '/api/wallets', { name: ' ', type: 'cash' }, 'Vui lòng nhập tên ví (tối đa 100 ký tự)'],
    ['create wallet rejects an unknown type', 'POST', '/api/wallets', { name: 'Ví test', type: 'abc' }, 'Loại ví không hợp lệ'],
    ['create wallet rejects a negative balance', 'POST', '/api/wallets', { name: 'Ví test', type: 'cash', balance: -1 }, 'Số dư không hợp lệ'],
    ['update wallet rejects a non-numeric id', 'PUT', '/api/wallets/abc', {}, 'Mã ví không hợp lệ'],
    ['update wallet rejects an empty update', 'PUT', '/api/wallets/1', {}, 'Không có thông tin cần cập nhật'],
    ['transfer rejects missing wallets', 'POST', '/api/wallets/transfer', { amount: 1 }, 'Vui lòng chọn ví nguồn và ví đích'],
    ['transfer rejects identical wallets', 'POST', '/api/wallets/transfer', { from_wallet_id: 1, to_wallet_id: 1, amount: 1 }, 'Ví nguồn và ví đích phải khác nhau'],
    ['transfer rejects a zero amount', 'POST', '/api/wallets/transfer', { from_wallet_id: 1, to_wallet_id: 2, amount: 0 }, 'Số tiền phải lớn hơn 0'],
    ['transfer rejects a negative amount', 'POST', '/api/wallets/transfer', { from_wallet_id: 1, to_wallet_id: 2, amount: -1 }, 'Số tiền phải lớn hơn 0'],
    ['transfer rejects a note longer than 500 characters', 'POST', '/api/wallets/transfer', { from_wallet_id: 1, to_wallet_id: 2, amount: 1, note: 'a'.repeat(501) }, 'Ghi chú tối đa 500 ký tự']
  ];

  for (const [name, method, path, body, message] of cases) {
    await t.test(name, async () => {
      const response = await call(method, path, { body, token });
      assert.strictEqual(response.status, 400);
      assert.strictEqual(response.json.message, message);
    });
  }
});
