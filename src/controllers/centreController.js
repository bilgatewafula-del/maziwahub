// Collection centres (used by the staff page to fill the centre list)
const db = require('../config/db');

// GET /api/centres   (clerk, manager)
exports.listCentres = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT centre_id, name, rate_per_litre FROM centres ORDER BY name');
    res.status(200).json({ data: rows });
  } catch (err) {
    next(err);
  }
};
