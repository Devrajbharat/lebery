const express = require('express');
const { validateRequest, schemas } = require('../middleware/validation');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
  signup,
  login,
  getProfile,
  updateProfile,
  getAllStudents,
} = require('../controllers/authController');

const router = express.Router();

// Public routes
router.post('/signup', validateRequest(schemas.signup), signup);
router.post('/login', validateRequest(schemas.login), login);

// Protected routes
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);

// Admin routes
router.get('/students', authMiddleware, adminMiddleware, getAllStudents);

module.exports = router;
