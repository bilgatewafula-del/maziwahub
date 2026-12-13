// Task 2c: the two SQL reports as JSON
const db = require('../config/db');

// GET /api/reports/farmer-totals?month=2026-10   (month is optional, default 2026-10)
exports.farmerTotals = async (req, res, next) => {
  try {
    const month = req.query.month || '2026-10';
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ error: 'month must look like 2026-10' });
    }
    const [rows] = await db.query(
      `SELECT f.farmer_no, f.name,
              SUM(d.litres) AS total_litres,
              SUM(d.litres * c.rate_per_litre) AS total_amount
       FROM deliveries d
       JOIN farmers f ON f.farmer_id = d.farmer_id
       JOIN centres c ON c.centre_id = d.centre_id
       WHERE DATE_FORMAT(d.delivery_date, '%Y-%m') = ?
       GROUP BY f.farmer_id, f.farmer_no, f.name
       ORDER BY f.farmer_no`,
      [month]
    );
    res.status(200).json({ month, data: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/centre-counts
exports.centreCounts = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT c.name AS centre, COUNT(d.delivery_id) AS number_of_deliveries
       FROM centres c
       LEFT JOIN deliveries d ON d.centre_id = c.centre_id
       GROUP BY c.centre_id, c.name
       ORDER BY c.name`
    );
    res.status(200).json({ data: rows });
  } catch (err) {
    next(err);
  }
};
