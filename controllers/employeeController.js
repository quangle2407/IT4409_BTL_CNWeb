const Employee = require('../models/Employee');

const getAllEmployees = async (req, res) => {
  try {
    const { search } = req.query;
    const employees = await Employee.findAll(search || '');
    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findById(id);
    
    if (!employee) {
      return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    }
    
    res.json(employee);
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const createEmployee = async (req, res) => {
  try {
    const { employee_code, full_name, phone, address, birth_year, gender, shift } = req.body;
    
    if (!employee_code || !full_name) {
      return res.status(400).json({ message: 'Mã nhân viên và họ tên là bắt buộc' });
    }
    
    // Check if employee code exists
    const existing = await Employee.findByCode(employee_code);
    if (existing) {
      return res.status(400).json({ message: 'Mã nhân viên đã tồn tại' });
    }
    
    const employee = await Employee.create({
      employee_code,
      full_name,
      phone,
      address,
      birth_year,
      gender,
      shift
    });
    
    res.status(201).json({ message: 'Thêm nhân viên thành công', employee });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, phone, address, birth_year, gender, shift } = req.body;
    
    if (!full_name) {
      return res.status(400).json({ message: 'Họ tên là bắt buộc' });
    }
    
    const employee = await Employee.update(id, {
      full_name,
      phone,
      address,
      birth_year,
      gender,
      shift
    });
    
    res.json({ message: 'Cập nhật nhân viên thành công', employee });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Employee.delete(id);
    
    if (!result.deleted) {
      return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    }
    
    res.json({ message: 'Xóa nhân viên thành công' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee
};

