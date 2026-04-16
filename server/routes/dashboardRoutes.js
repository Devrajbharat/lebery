const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
  getStudentDashboard,
  getBorrowHistory,
  getTeacherDashboard,
  getOverdueReport,
  getIssuedBooksReport,
} = require('../controllers/dashboardController');

const router = express.Router();

// Student routes
router.get('/student', authMiddleware, getStudentDashboard);
router.get('/student/borrow-history', authMiddleware, getBorrowHistory);

// Teacher routes
router.get('/teacher', authMiddleware, adminMiddleware, getTeacherDashboard);
router.get('/teacher/overdue-report', authMiddleware, adminMiddleware, getOverdueReport);
router.get(
  '/teacher/issued-books-report',
  authMiddleware,
  adminMiddleware,
  getIssuedBooksReport
);

module.exports = router;
