const router = require('express').Router();
const controller = require('../controllers/reportController');
const { requireLogin, requireRole } = require('../middleware/auth');

router.use(requireLogin, requireRole('clerk', 'manager'));

router.get('/farmer-totals', controller.farmerTotals);
router.get('/centre-counts', controller.centreCounts);

module.exports = router;
