const router = require('express').Router();
const upload = require('../middleware/upload');
const controller = require('../controllers/uploadController');
const { requireLogin, requireRole } = require('../middleware/auth');

router.post(
  '/:id/certificates',
  requireLogin,
  requireRole('clerk', 'manager'),
  upload.single('certificate'), // multer reads the file field called "certificate"
  controller.uploadCertificate
);

module.exports = router;
