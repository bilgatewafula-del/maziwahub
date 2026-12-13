// Task 5b: multer settings for the milk quality certificate
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const uploadFolder = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadFolder, { recursive: true });

// The file type decides the extension we save with. We never use the user's file name.
const ALLOWED_TYPES = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
};
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];

const storage = multer.diskStorage({
  destination: uploadFolder,
  // Give every file a NEW random name
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED_TYPES[file.mimetype]),
});

function fileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_TYPES[file.mimetype] && ALLOWED_EXTENSIONS.includes(extension)) {
    return cb(null, true);
  }
  const error = new Error('Only PDF, JPG and PNG files are allowed');
  error.status = 400;
  cb(error);
}

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, // 2 MB, one file
});
