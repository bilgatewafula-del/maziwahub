const router = require('express').Router();
const controller = require('../controllers/paymentController');
const { requireLogin, requireRole, allowOwnFarmerOrStaff } = require('../middleware/auth');

// Farmer: own payments only. Clerk and manager: any farmer.
router.get('/payments/:farmerId', requireLogin, allowOwnFarmerOrStaff('farmerId'), controller.getPayments);

// Manager only
router.post('/payouts/approve', requireLogin, requireRole('manager'), controller.approvePayout);

module.exports = router;
