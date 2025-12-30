const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStock,
  updateInventory
} = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Everyone can view products
router.get('/', getAllProducts);
router.get('/low-stock', authorize('manager'), getLowStock);
router.get('/:id', getProductById);

// Only managers can modify products
router.post('/', authorize('manager'), createProduct);
router.put('/:id', authorize('manager'), updateProduct);
router.delete('/:id', authorize('manager'), deleteProduct);
router.post('/:id/inventory', authorize('manager'), updateInventory);

module.exports = router;

