const express = require('express');
const router = express.Router();

const {
  getAllUsers,
  getAllProducts,
  getStats,
  deleteUser
} = require('./admincontroller');

const { protect, adminOnly } = require('./authMiddleware');

router.get('/users', protect, adminOnly, getAllUsers);
router.get('/products', protect, adminOnly, getAllProducts);
router.get('/stats', protect, adminOnly, getStats);
router.delete('/users/:id', protect, adminOnly, deleteUser);

module.exports = router;