const express = require('express');
const { validateRequest, schemas } = require('../middleware/validation');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
  getStudentFines,
  getAllFines,
  updateFine,
  markFinePaid,
} = require('../controllers/fineController');

const router = express.Router();

// Student routes
router.get('/my-fines', authMiddleware, getStudentFines);

// Teacher routes
router.get('/', authMiddleware, adminMiddleware, getAllFines);

router.patch(
  '/:fineId',
  authMiddleware,
  adminMiddleware,
  validateRequest(schemas.updateFine),
  updateFine
);

router.patch('/:fineId/paid', authMiddleware, adminMiddleware, markFinePaid);

module.exports = router;
