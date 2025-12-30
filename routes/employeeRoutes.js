const express = require('express');
const router = express.Router();
const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee
} = require('../controllers/employeeController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Only managers can manage employees
router.get('/', authorize('manager'), getAllEmployees);
router.get('/:id', authorize('manager'), getEmployeeById);
router.post('/', authorize('manager'), createEmployee);
router.put('/:id', authorize('manager'), updateEmployee);
router.delete('/:id', authorize('manager'), deleteEmployee);

module.exports = router;

