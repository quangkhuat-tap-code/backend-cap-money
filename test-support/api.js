process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '1';

const jwt = require('jsonwebtoken');
const app = require('../src/app');

let server;
let baseUrl;

function start() {
  return new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
    server.once('error', reject);
  });
}

function stop() {
  if (!server) return Promise.resolve();
  return new Promise((resolve, reject) => {
    server.close(err => err ? reject(err) : resolve());
  });
}

async function call(method, path, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, json: await response.json() };
}

function makeToken(options = {}) {
  const { secret = process.env.JWT_SECRET, expiresIn = '7d' } = options;
  return jwt.sign({ id: 1 }, secret, { expiresIn });
}

module.exports = { start, stop, call, makeToken };
