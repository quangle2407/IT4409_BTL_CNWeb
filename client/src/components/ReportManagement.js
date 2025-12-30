import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ReportManagement.css';

const ReportManagement = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [revenueStats, setRevenueStats] = useState(null);
  const [inventoryTransactions, setInventoryTransactions] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [employeeSales, setEmployeeSales] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      fetchReports();
    }
  }, [startDate, endDate]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [revenueRes, inventoryRes, topProductsRes, employeeSalesRes] = await Promise.all([
        axios.get('/api/reports/revenue', { params: { startDate, endDate } }),
        axios.get('/api/reports/inventory', { params: { startDate, endDate } }),
        axios.get('/api/reports/top-products', { params: { startDate, endDate } }),
        axios.get('/api/reports/employee-sales', { params: { startDate, endDate } })
      ]);

      setRevenueStats(revenueRes.data);
      setInventoryTransactions(inventoryRes.data);
      setTopProducts(topProductsRes.data);
      setEmployeeSales(employeeSalesRes.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-management">
      <h1>Báo cáo & Thống kê</h1>

      <div className="date-filter">
        <div className="form-group">
          <label>Từ ngày</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label>Đến ngày</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <button onClick={fetchReports} className="btn btn-primary" style={{ marginTop: '25px' }}>
          Tải lại
        </button>
      </div>

      {loading ? (
        <div>Đang tải dữ liệu...</div>
      ) : (
        <>
          {revenueStats && (
            <div className="card">
              <h2>Thống kê doanh thu</h2>
              <div className="revenue-summary">
                <div className="summary-item">
                  <h3>Tổng doanh thu</h3>
                  <p className="amount">{parseInt(revenueStats.totals?.total_revenue || 0).toLocaleString('vi-VN')} đ</p>
                </div>
                <div className="summary-item">
                  <h3>Tổng số hóa đơn</h3>
                  <p className="amount">{revenueStats.totals?.total_invoices || 0}</p>
                </div>
                <div className="summary-item">
                  <h3>Tổng sản phẩm bán</h3>
                  <p className="amount">{revenueStats.totals?.total_products_sold || 0}</p>
                </div>
              </div>

              <h3 style={{ marginTop: '30px' }}>Doanh thu theo ngày</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Ngày</th>
                    <th>Số hóa đơn</th>
                    <th>Số lượng SP</th>
                    <th>Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {revenueStats.daily?.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center' }}>Không có dữ liệu</td>
                    </tr>
                  ) : (
                    revenueStats.daily?.map((day, index) => (
                      <tr key={index}>
                        <td>{new Date(day.date).toLocaleDateString('vi-VN')}</td>
                        <td>{day.invoice_count}</td>
                        <td>{day.total_quantity || 0}</td>
                        <td>{parseInt(day.total_revenue || 0).toLocaleString('vi-VN')} đ</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          <div className="report-grid">
            <div className="card">
              <h2>Sản phẩm bán chạy</h2>
              <table className="table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Số lượng bán</th>
                    <th>Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.length === 0 ? (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center' }}>Không có dữ liệu</td>
                    </tr>
                  ) : (
                    topProducts.map((product) => (
                      <tr key={product.id}>
                        <td>{product.product_name}</td>
                        <td>{product.total_sold || 0}</td>
                        <td>{parseInt(product.total_revenue || 0).toLocaleString('vi-VN')} đ</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="card">
              <h2>Doanh số nhân viên</h2>
              <table className="table">
                <thead>
                  <tr>
                    <th>Nhân viên</th>
                    <th>Số hóa đơn</th>
                    <th>Doanh số</th>
                  </tr>
                </thead>
                <tbody>
                  {employeeSales.length === 0 ? (
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'center' }}>Không có dữ liệu</td>
                    </tr>
                  ) : (
                    employeeSales.map((emp) => (
                      <tr key={emp.id}>
                        <td>{emp.full_name}</td>
                        <td>{emp.invoice_count || 0}</td>
                        <td>{parseInt(emp.total_sales || 0).toLocaleString('vi-VN')} đ</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>Lịch sử nhập - xuất kho</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Sản phẩm</th>
                  <th>Loại</th>
                  <th>Số lượng</th>
                  <th>Nhân viên</th>
                </tr>
              </thead>
              <tbody>
                {inventoryTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center' }}>Không có dữ liệu</td>
                  </tr>
                ) : (
                  inventoryTransactions.map((trans) => (
                    <tr key={trans.id}>
                      <td>{new Date(trans.created_at).toLocaleString('vi-VN')}</td>
                      <td>{trans.product_name}</td>
                      <td>
                        <span className={`transaction-badge ${trans.transaction_type}`}>
                          {trans.transaction_type === 'import' ? 'Nhập' : 
                           trans.transaction_type === 'export' ? 'Xuất' : 'Điều chỉnh'}
                        </span>
                      </td>
                      <td>{trans.quantity > 0 ? '+' : ''}{trans.quantity}</td>
                      <td>{trans.employee_name || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportManagement;

