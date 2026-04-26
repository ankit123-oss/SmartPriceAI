const express = require('express');
const router = express.Router();

const {
  addProduct,
  getMyProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('./productcontroller');

const { protect } = require('./authMiddleware');

router.post('/add', protect, addProduct);
router.get('/my-products', protect, getMyProducts);
router.get('/:id', protect, getProductById);
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;