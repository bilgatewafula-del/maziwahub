// Creates test users with HASHED passwords. Run after setup-db:  npm run seed-users
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

const users = [
  { phone: '0700000111', password: 'Farmer@123',  role: 'farmer',  farmerId: 12 }, // F012 Wafula
  { phone: '0700000222', password: 'Farmer@123',  role: 'farmer',  farmerId: 47 }, // F047 Naliaka
  { phone: '0711111111', password: 'Clerk@123',   role: 'clerk',   farmerId: null },
  { phone: '0722222222', password: 'Manager@123', role: 'manager', farmerId: null },
];

async function main() {
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await db.query(
      `INSERT INTO users (phone, password_hash, role, farmer_id) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role), farmer_id = VALUES(farmer_id)`,
      [u.phone, hash, u.role, u.farmerId]
    );
    console.log(`User ready: ${u.phone} (${u.role})`);
  }
  await db.end();
}

main().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
