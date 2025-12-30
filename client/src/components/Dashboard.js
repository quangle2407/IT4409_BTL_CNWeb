import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const isManager = user?.role === 'manager';

  return (
    <div className="dashboard">
      <h1>Trang chủ</h1>
      
      <div className="dashboard-welcome">
        <h2>Chào mừng, {user?.username}!</h2>
        <p>Vai trò: {isManager ? 'Quản lý' : 'Nhân viên'}</p>
      </div>

      <div className="dashboard-cards">
        {isManager && (
          <>
            <div className="dashboard-card">
              <h3>Quản lý nhân sự</h3>
              <p>Quản lý thông tin nhân viên, thêm, sửa, xóa và tìm kiếm</p>
            </div>
            
            <div className="dashboard-card">
              <h3>Quản lý sản phẩm</h3>
              <p>Cập nhật thông tin sản phẩm, quản lý tồn kho và phân loại</p>
            </div>
            
            <div className="dashboard-card">
              <h3>Báo cáo & Thống kê</h3>
              <p>Xem thống kê doanh thu, nhập - xuất hàng</p>
            </div>
          </>
        )}
        
        <div className="dashboard-card">
          <h3>Bán hàng</h3>
          <p>Tạo hóa đơn, tra cứu sản phẩm và quản lý khách hàng</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

