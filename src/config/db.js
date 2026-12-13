// Connection to MySQL. One "pool" is shared by the whole app.
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'maziwahub',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,      // dates come back as '2026-10-01' (not messy time-zone dates)
  decimalNumbers: true,   // litres come back as numbers, not text
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
});

module.exports = pool;
