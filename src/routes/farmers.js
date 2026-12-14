const router = require('express').Router();
const controller = require('../controllers/farmerController');
const { requireLogin, requireRole, allowOwnFarmerOrStaff } = require('../middleware/auth');

router.use(requireLogin);

router.get('/', requireRole('clerk', 'manager'), controller.listFarmers);
router.post('/', requireRole('clerk', 'manager'), controller.createFarmer);
router.get('/:id/deliveries', allowOwnFarmerOrStaff('id'), controller.listFarmerDeliveries);

module.exports = router;
