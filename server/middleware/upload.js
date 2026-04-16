const path = require('path');
const fs = require('fs');
const multer = require('multer');

const coverDir = path.join(__dirname, '..', 'uploads', 'book-covers');
const pdfDir = path.join(__dirname, '..', 'uploads', 'book-files');

fs.mkdirSync(coverDir, { recursive: true });
fs.mkdirSync(pdfDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === 'pdfFile') {
      return cb(null, pdfDir);
    }

    return cb(null, coverDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    const safeName = (path.basename(file.originalname || file.fieldname || 'upload', ext) || 'upload')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();

    cb(null, `${Date.now()}-${safeName}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (file.fieldname === 'coverImageFile') {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed for book covers'));
    }

    return cb(null, true);
  }

  if (file.fieldname === 'pdfFile') {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = path.extname(file.originalname || '').toLowerCase() === '.pdf';

    if (!isPdfMime && !isPdfExt) {
      return cb(new Error('Only PDF files are allowed for book documents'));
    }

    return cb(null, true);
  }

  return cb(new Error('Unsupported upload field'));
};

const bookUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
});

module.exports = { bookUpload };
