const express = require('express');
const { validateRequest, schemas } = require('../middleware/validation');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { bookUpload } = require('../middleware/upload');
const {
  getAllBooks,
  getPopularBooks,
  getRecentBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  importSampleBooks,
} = require('../controllers/bookController');

const router = express.Router();

// Public routes
router.get('/', getAllBooks);
router.get('/popular', getPopularBooks);
router.get('/recent', getRecentBooks);
router.post('/import-samples', authMiddleware, adminMiddleware, importSampleBooks);
router.get('/:id', getBookById);

// Protected routes (teacher only)
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  bookUpload.fields([
    { name: 'coverImageFile', maxCount: 1 },
    { name: 'pdfFile', maxCount: 1 },
  ]),
  validateRequest(schemas.createBook),
  createBook
);

router.put(
  '/:id',
  authMiddleware,
  adminMiddleware,
  bookUpload.fields([
    { name: 'coverImageFile', maxCount: 1 },
    { name: 'pdfFile', maxCount: 1 },
  ]),
  validateRequest(schemas.updateBook),
  updateBook
);

router.delete('/:id', authMiddleware, adminMiddleware, deleteBook);

module.exports = router;
