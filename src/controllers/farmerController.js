// Task 3: farmers and one farmer's deliveries
const db = require('../config/db');
const { getPaging } = require('../utils/paging');

// POST /api/farmers   body: { farmerNo, name, phone }
exports.createFarmer = async (req, res, next) => {
  try {
    const { farmerNo, name, phone } = req.body;
    if (!farmerNo || !name || !phone) {
      return res.status(400).json({ error: 'farmerNo, name and phone are required' });
    }
    if (!/^0\d{9}$/.test(phone)) {
      return res.status(400).json({ error: 'phone must have 10 digits and start with 0' });
    }
    const [result] = await db.query('INSERT INTO farmers (farmer_no, name, phone) VALUES (?, ?, ?)', [
      farmerNo,
      name,
      phone,
    ]);
    res.status(201).json({ message: 'Farmer added', farmerId: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      // the UNIQUE rule on farmer_no / phone stops two numbers or duplicate farmers
      return res.status(409).json({ error: 'A farmer with this farmer number or phone already exists' });
    }
    next(err);
  }
};

// GET /api/farmers/:id/deliveries?page=1&limit=5
exports.listFarmerDeliveries = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaging(req);
    const farmerId = req.params.id;

    const [farmers] = await db.query('SELECT farmer_no, name FROM farmers WHERE farmer_id = ?', [farmerId]);
    if (farmers.length === 0) return res.status(404).json({ error: 'Farmer not found' });

    const [rows] = await db.query(
      `SELECT d.delivery_id, d.delivery_date, c.name AS centre, d.litres,
              c.rate_per_litre AS rate, d.litres * c.rate_per_litre AS amount
       FROM deliveries d
       JOIN centres c ON c.centre_id = d.centre_id
       WHERE d.farmer_id = ?
       ORDER BY d.delivery_date DESC, d.delivery_id DESC
       LIMIT ? OFFSET ?`,
      [farmerId, limit, offset]
    );
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM deliveries WHERE farmer_id = ?', [farmerId]);

    res.status(200).json({
      farmer: farmers[0],
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: rows,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/farmers   (clerk, manager) - used by the staff page to fill the farmer list
exports.listFarmers = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT farmer_id, farmer_no, name, phone FROM farmers ORDER BY farmer_no');
    res.status(200).json({ data: rows });
  } catch (err) {
    next(err);
  }
};
