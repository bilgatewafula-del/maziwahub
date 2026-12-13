// Task 5b: save the certificate record after multer has stored the file
const fs = require('fs');
const db = require('../config/db');

// The first bytes of a REAL file. A fake file renamed to .pdf will not have these.
const SIGNATURES = {
  'application/pdf': [0x25, 0x50, 0x44, 0x46], // %PDF
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47],
};

function startsLikeRealFile(filePath, mimeType) {
  const buffer = Buffer.alloc(4);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, buffer, 0, 4, 0);
  fs.closeSync(fd);
  return SIGNATURES[mimeType].every((byte, i) => buffer[i] === byte);
}

function removeFile(file) {
  if (file) fs.unlink(file.path, () => {}); // delete a rejected file from disk
}

// POST /api/centres/:id/certificates   form-data: certificate (file), month (text)
exports.uploadCertificate = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Please attach a file in the field called "certificate"' });

    const { month } = req.body;
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      removeFile(req.file);
      return res.status(400).json({ error: 'month is required and must look like 2026-10' });
    }

    const [centres] = await db.query('SELECT centre_id FROM centres WHERE centre_id = ?', [req.params.id]);
    if (centres.length === 0) {
      removeFile(req.file);
      return res.status(404).json({ error: 'Centre not found' });
    }

    if (!startsLikeRealFile(req.file.path, req.file.mimetype)) {
      removeFile(req.file);
      return res.status(400).json({ error: 'The file content does not match its type. File rejected' });
    }

    await db.query(
      `INSERT INTO certificates (centre_id, month, original_name, stored_name, mime_type, size_bytes, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, month, req.file.originalname, req.file.filename, req.file.mimetype, req.file.size, req.user.id]
    );

    res.status(201).json({
      message: 'Certificate uploaded',
      savedAs: req.file.filename,
      sizeBytes: req.file.size,
    });
  } catch (err) {
    removeFile(req.file);
    next(err);
  }
};
