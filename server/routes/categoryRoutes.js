const express = require('express');
const { validateRequest, schemas } = require('../middleware/validation');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

const router = express.Router();

// Public routes
router.get('/', getAllCategories);

// Protected routes (teacher only)
router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  validateRequest(schemas.createCategory),
  createCategory
);

router.put('/:id', authMiddleware, adminMiddleware, updateCategory);
router.delete('/:id', authMiddleware, adminMiddleware, deleteCategory);

module.exports = router;
