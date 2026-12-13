// Task 1c + Task 3: the LOGIC for deliveries (the routes file only points here)
const db = require('../config/db');
const { getPaging } = require('../utils/paging');

// Checks the litres value. Returns { value } when good, { error } when bad.
function checkLitres(raw) {
  if (raw === undefined || raw === null || raw === '') return { error: 'litres is required' };
  const litres = Number(raw);
  if (Number.isNaN(litres)) return { error: 'litres must be a number' };
  if (litres <= 0) return { error: 'litres must be greater than 0' };
  if (litres > 1000) return { error: 'litres is too big for one delivery (maximum 1000)' };
  return { value: litres };
}

// The same SELECT is used when listing deliveries
const DELIVERY_SELECT = `
  SELECT d.delivery_id, d.delivery_date, f.farmer_id, f.farmer_no, f.name AS farmer_name,
         c.name AS centre, d.litres, c.rate_per_litre AS rate,
         d.litres * c.rate_per_litre AS amount
  FROM deliveries d
  JOIN farmers f ON f.farmer_id = d.farmer_id
  JOIN centres c ON c.centre_id = d.centre_id`;

// GET /api/deliveries?page=1&limit=5   (clerk, manager)
exports.listDeliveries = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaging(req);
    const [rows] = await db.query(
      DELIVERY_SELECT + ' ORDER BY d.delivery_date DESC, d.delivery_id DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM deliveries');
    res.status(200).json({ page, limit, total, totalPages: Math.ceil(total / limit), data: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/deliveries/:id
exports.getDelivery = async (req, res, next) => {
  try {
    const [rows] = await db.query(DELIVERY_SELECT + ' WHERE d.delivery_id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Delivery not found' });
    res.status(200).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// POST /api/deliveries   body: { farmerId, litres, centreId (optional, default 1), deliveryDate (optional) }
exports.createDelivery = async (req, res, next) => {
  try {
    const { farmerId, centreId = 1, deliveryDate } = req.body;

    const check = checkLitres(req.body.litres);
    if (check.error) return res.status(400).json({ error: check.error });          // wrong litres -> 400
    if (!farmerId) return res.status(400).json({ error: 'farmerId is required' });
    if (deliveryDate && !/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)) {
      return res.status(400).json({ error: 'deliveryDate must look like 2026-10-01' });
    }

    const [farmers] = await db.query('SELECT farmer_id FROM farmers WHERE farmer_id = ?', [farmerId]);
    if (farmers.length === 0) return res.status(404).json({ error: 'Farmer not found' });

    const [centres] = await db.query('SELECT centre_id FROM centres WHERE centre_id = ?', [centreId]);
    if (centres.length === 0) return res.status(404).json({ error: 'Centre not found' });

    const [result] = await db.query(
      'INSERT INTO deliveries (delivery_date, farmer_id, centre_id, litres) VALUES (COALESCE(?, CURDATE()), ?, ?, ?)',
      [deliveryDate || null, farmerId, centreId, check.value]
    );
    res.status(201).json({ message: 'Delivery saved', deliveryId: result.insertId }); // saved -> 201
  } catch (err) {
    next(err); // any surprise goes to the error handler, so the page never hangs
  }
};

// PATCH /api/deliveries/:id   body: { litres }   (only the litres change)
exports.updateLitres = async (req, res, next) => {
  try {
    const check = checkLitres(req.body.litres);
    if (check.error) return res.status(400).json({ error: check.error });

    const [result] = await db.query('UPDATE deliveries SET litres = ? WHERE delivery_id = ?', [
      check.value,
      req.params.id,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Delivery not found' });
    res.status(200).json({ message: 'Litres corrected', deliveryId: Number(req.params.id), litres: check.value });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/deliveries/:id
exports.deleteDelivery = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM deliveries WHERE delivery_id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Delivery not found' });
    res.status(204).end(); // 204 = done, nothing to send back
  } catch (err) {
    next(err);
  }
};
