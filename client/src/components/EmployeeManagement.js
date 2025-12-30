import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EmployeeManagement.css';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    employee_code: '',
    full_name: '',
    phone: '',
    address: '',
    birth_year: '',
    gender: '',
    shift: ''
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, [searchTerm]);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees', {
        params: { search: searchTerm }
      });
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEmployee) {
        await axios.put(`/api/employees/${editingEmployee.id}`, formData);
        setMessage('Cập nhật nhân viên thành công');
      } else {
        await axios.post('/api/employees', formData);
        setMessage('Thêm nhân viên thành công');
      }
      setShowModal(false);
      setEditingEmployee(null);
      setFormData({
        employee_code: '',
        full_name: '',
        phone: '',
        address: '',
        birth_year: '',
        gender: '',
        shift: ''
      });
      fetchEmployees();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Có lỗi xảy ra');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      employee_code: employee.employee_code,
      full_name: employee.full_name,
      phone: employee.phone || '',
      address: employee.address || '',
      birth_year: employee.birth_year || '',
      gender: employee.gender || '',
      shift: employee.shift || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      try {
        await axios.delete(`/api/employees/${id}`);
        setMessage('Xóa nhân viên thành công');
        fetchEmployees();
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage(error.response?.data?.message || 'Có lỗi xảy ra');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormData({
      employee_code: '',
      full_name: '',
      phone: '',
      address: '',
      birth_year: '',
      gender: '',
      shift: ''
    });
    setShowModal(true);
  };

  return (
    <div className="employee-management">
      <div className="page-header">
        <h1>Quản lý nhân sự</h1>
        <button onClick={openAddModal} className="btn btn-primary">
          Thêm nhân viên
        </button>
      </div>

      {message && (
        <div className={`alert ${message.includes('thành công') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      <div className="search-box">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên hoặc mã nhân viên..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Mã NV</th>
              <th>Họ tên</th>
              <th>Số điện thoại</th>
              <th>Địa chỉ</th>
              <th>Năm sinh</th>
              <th>Giới tính</th>
              <th>Ca làm</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center' }}>Không có dữ liệu</td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id}>
                  <td>{emp.employee_code}</td>
                  <td>{emp.full_name}</td>
                  <td>{emp.phone || '-'}</td>
                  <td>{emp.address || '-'}</td>
                  <td>{emp.birth_year || '-'}</td>
                  <td>{emp.gender || '-'}</td>
                  <td>{emp.shift || '-'}</td>
                  <td>
                    <button
                      onClick={() => handleEdit(emp)}
                      className="btn btn-secondary"
                      style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(emp.id)}
                      className="btn btn-danger"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingEmployee ? 'Sửa nhân viên' : 'Thêm nhân viên'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Mã nhân viên *</label>
                <input
                  type="text"
                  name="employee_code"
                  value={formData.employee_code}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingEmployee}
                />
              </div>
              <div className="form-group">
                <label>Họ tên *</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Số điện thoại</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Địa chỉ</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Năm sinh</label>
                <input
                  type="number"
                  name="birth_year"
                  value={formData.birth_year}
                  onChange={handleInputChange}
                  min="1950"
                  max="2010"
                />
              </div>
              <div className="form-group">
                <label>Giới tính</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                >
                  <option value="">Chọn giới tính</option>
                  <option value="Nam">Nam</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
              <div className="form-group">
                <label>Ca làm</label>
                <select
                  name="shift"
                  value={formData.shift}
                  onChange={handleInputChange}
                >
                  <option value="">Chọn ca</option>
                  <option value="Ca 1">Ca 1</option>
                  <option value="Ca 2">Ca 2</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEmployee ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;

