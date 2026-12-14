const router = require('express').Router();
const upload = require('../middleware/upload');
const uploadController = require('../controllers/uploadController');
const centreController = require('../controllers/centreController');
const { requireLogin, requireRole } = require('../middleware/auth');

router.get('/', requireLogin, requireRole('clerk', 'manager'), centreController.listCentres);

router.post(
  '/:id/certificates',
  requireLogin,
  requireRole('clerk', 'manager'),
  upload.single('certificate'), // multer reads the file field called "certificate"
  uploadController.uploadCertificate
);

module.exports = router;
