const express = require('express');
const { validateRequest, schemas } = require('../middleware/validation');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
  createIssueRequest,
  createReturnRequest,
  studentReturnBook,
  createReservation,
  getStudentRequests,
  getAllRequests,
  approveIssueRequest,
  rejectIssueRequest,
  confirmReturn,
} = require('../controllers/requestController');

const router = express.Router();

// Student routes
router.post(
  '/issue',
  authMiddleware,
  validateRequest(schemas.issueRequest),
  createIssueRequest
);

router.post('/return', authMiddleware, createReturnRequest);
router.patch('/:issuedBookId/student-return', authMiddleware, studentReturnBook);

router.post(
  '/reservation',
  authMiddleware,
  validateRequest(schemas.issueRequest),
  createReservation
);

router.get('/my-requests', authMiddleware, getStudentRequests);

// Teacher routes
router.get('/', authMiddleware, adminMiddleware, getAllRequests);

router.patch(
  '/:requestId/approve',
  authMiddleware,
  adminMiddleware,
  approveIssueRequest
);

router.patch(
  '/:requestId/reject',
  authMiddleware,
  adminMiddleware,
  rejectIssueRequest
);

router.patch(
  '/:issuedBookId/confirm-return',
  authMiddleware,
  adminMiddleware,
  confirmReturn
);

module.exports = router;
