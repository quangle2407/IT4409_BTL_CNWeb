const express = require('express');
const router = express.Router();
const {
  getRevenueStats,
  getInventoryTransactions,
  getTopSellingProducts,
  getEmployeeSales
} = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authentication and manager role
router.use(authenticate);
router.use(authorize('manager'));

router.get('/revenue', getRevenueStats);
router.get('/inventory', getInventoryTransactions);
router.get('/top-products', getTopSellingProducts);
router.get('/employee-sales', getEmployeeSales);

module.exports = router;

