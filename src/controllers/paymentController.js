// Task 4c: payments (money earned) and the monthly payout approval
const db = require('../config/db');

// GET /api/payments/:farmerId?month=2026-10
exports.getPayments = async (req, res, next) => {
  try {
    const month = req.query.month || '2026-10';
    if (!/^\d{4}-\d{2}$/.test(month)) return res.status(400).json({ error: 'month must look like 2026-10' });

    const [farmers] = await db.query('SELECT farmer_no, name FROM farmers WHERE farmer_id = ?', [req.params.farmerId]);
    if (farmers.length === 0) return res.status(404).json({ error: 'Farmer not found' });

    const [[totals]] = await db.query(
      `SELECT COALESCE(SUM(d.litres), 0) AS total_litres,
              COALESCE(SUM(d.litres * c.rate_per_litre), 0) AS total_amount
       FROM deliveries d
       JOIN centres c ON c.centre_id = d.centre_id
       WHERE d.farmer_id = ? AND DATE_FORMAT(d.delivery_date, '%Y-%m') = ?`,
      [req.params.farmerId, month]
    );
    const [approved] = await db.query('SELECT payout_id FROM payouts WHERE month = ?', [month]);

    res.status(200).json({
      farmerNo: farmers[0].farmer_no,
      name: farmers[0].name,
      month,
      totalLitres: totals.total_litres,
      totalAmount: totals.total_amount,
      payoutApproved: approved.length > 0,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/payouts/approve   body: { month }   (manager only)
exports.approvePayout = async (req, res, next) => {
  try {
    const { month } = req.body;
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ error: 'month is required and must look like 2026-10' });
    }
    await db.query('INSERT INTO payouts (month, approved_by) VALUES (?, ?)', [month, req.user.id]);
    res.status(201).json({ message: `Payout for ${month} approved` });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'This month is already approved' });
    next(err);
  }
};
