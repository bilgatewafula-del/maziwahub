// Task 1c: the delivery routes live here. The LOGIC lives in controllers/deliveryController.js
const router = require('express').Router();
const controller = require('../controllers/deliveryController');
const { requireLogin, requireRole } = require('../middleware/auth');

router.use(requireLogin); // every delivery route needs a login

router.get('/', requireRole('clerk', 'manager'), controller.listDeliveries);
router.get('/:id', requireRole('clerk', 'manager'), controller.getDelivery);
router.post('/', requireRole('clerk', 'manager'), controller.createDelivery);
router.patch('/:id', requireRole('clerk', 'manager'), controller.updateLitres);
router.delete('/:id', requireRole('clerk', 'manager'), controller.deleteDelivery);

module.exports = router;
