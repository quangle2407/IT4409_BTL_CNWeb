import React, { useContext } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Layout.css';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isManager = user?.role === 'manager';

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>Quản lý Cửa hàng</h2>
          <p className="user-info">
            {user?.username} ({user?.role === 'manager' ? 'Quản lý' : 'Nhân viên'})
          </p>
        </div>
        
        <ul className="nav-menu">
          <li>
            <Link to="/">Trang chủ</Link>
          </li>
          {isManager && (
            <li>
              <Link to="/employees">Quản lý nhân sự</Link>
            </li>
          )}
          <li>
            <Link to="/products">Sản phẩm & Kho</Link>
          </li>
          <li>
            <Link to="/sales">Bán hàng</Link>
          </li>
          {isManager && (
            <li>
              <Link to="/reports">Báo cáo & Thống kê</Link>
            </li>
          )}
        </ul>
        
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn btn-secondary btn-block">
            Đăng xuất
          </button>
        </div>
      </nav>
      
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;

