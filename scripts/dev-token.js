require('dotenv').config();
const jwt = require('jsonwebtoken');

const userId = Number(process.argv[2] || 1);
const secret = process.env.JWT_SECRET;

if (!secret) {
  console.error('Thieu JWT_SECRET trong file .env');
  process.exit(1);
}

const token = jwt.sign({ id: userId }, secret, { expiresIn: '30d' });

console.log(token);
