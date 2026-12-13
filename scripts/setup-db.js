// Creates the database (if allowed) and runs database/schema.sql
// Works on your laptop AND on an online database. Run:  npm run setup-db
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const base = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  };
  const dbName = process.env.DB_NAME || 'maziwahub';

  // Step 1: try to create the database. Online hosts may already have one, so we ignore errors here.
  try {
    const first = await mysql.createConnection(base);
    await first.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await first.end();
  } catch (err) {
    console.log('Note: could not create the database (it may already exist). Continuing...');
  }

  // Step 2: run the schema file inside that database
  const conn = await mysql.createConnection({ ...base, database: dbName, multipleStatements: true });
  const sql = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  await conn.query(sql);
  await conn.end();
  console.log('Database ready: tables created and the 5 CAT rows inserted.');
}

main().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
