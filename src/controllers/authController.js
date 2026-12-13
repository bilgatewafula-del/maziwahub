// Task 4b: register and login (safe version)
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// POST /api/auth/register   body: { phone, password }
// A farmer can register ONLY if the clerk already added his phone number to the farmers table.
// The role is always "farmer" here, so nobody can make himself a manager.
exports.register = async (req, res, next) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ error: 'phone and password are required' });
    if (!/^0\d{9}$/.test(phone)) return res.status(400).json({ error: 'phone must have 10 digits and start with 0' });
    if (String(password).length < 8) return res.status(400).json({ error: 'password must be at least 8 characters' });

    const [farmers] = await db.query('SELECT farmer_id FROM farmers WHERE phone = ?', [phone]);
    if (farmers.length === 0) {
      return res.status(404).json({ error: 'No farmer has this phone number. Ask the clerk to add you first' });
    }

    const [existing] = await db.query('SELECT user_id FROM users WHERE phone = ?', [phone]);
    if (existing.length > 0) return res.status(409).json({ error: 'This phone number is already registered' });

    const passwordHash = await bcrypt.hash(password, 10); // scramble the password before saving
    await db.query('INSERT INTO users (phone, password_hash, role, farmer_id) VALUES (?, ?, ?, ?)', [
      phone,
      passwordHash,
      'farmer',
      farmers[0].farmer_id,
    ]);
    res.status(201).json({ message: 'Registered. You can now login' });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login   body: { phone, password }
exports.login = async (req, res, next) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ error: 'phone and password are required' });

    // "?" is a placeholder: the phone is sent as DATA, never as SQL code (stops SQL injection)
    const [rows] = await db.query('SELECT * FROM users WHERE phone = ?', [phone]);
    const user = rows[0];

    // Same message for "no such phone" and "wrong password", so attackers learn nothing
    const passwordOk = user && (await bcrypt.compare(password, user.password_hash));
    if (!passwordOk) return res.status(401).json({ error: 'Wrong phone or password' });

    const token = jwt.sign(
      { id: user.user_id, role: user.role, farmerId: user.farmer_id },
      process.env.JWT_SECRET, // secret from .env
      { expiresIn: '1h' }     // token dies after one hour
    );

    // Send only safe details. NEVER send the password hash.
    res.status(200).json({
      token,
      user: { id: user.user_id, phone: user.phone, role: user.role, farmerId: user.farmer_id },
    });
  } catch (err) {
    next(err);
  }
};
