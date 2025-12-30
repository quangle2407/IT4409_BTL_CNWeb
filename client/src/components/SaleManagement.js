import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SaleManagement.css';

const SaleManagement = () => {
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showInvoiceDetail, setShowInvoiceDetail] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [cart, setCart] = useState([]);
  const [customerData, setCustomerData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_address: ''
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchInvoices();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchInvoices = async () => {
    try {
      const response = await axios.get('/api/sales/invoices');
      setInvoices(response.data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    }
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product_id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.product_id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.id,
        product_code: product.product_code,
        product_name: product.product_name,
        unit_price: product.sale_price,
        quantity: 1
      }]);
    }
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.product_id !== productId));
    } else {
      setCart(cart.map(item =>
        item.product_id === productId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + (item.unit_price * item.quantity), 0);
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setMessage('Vui lòng thêm sản phẩm vào giỏ hàng');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    try {
      const items = cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price
      }));

      await axios.post('/api/sales/invoices', {
        customer_name: customerData.customer_name || null,
        customer_phone: customerData.customer_phone || null,
        customer_address: customerData.customer_address || null,
        items
      });

      setMessage('Tạo hóa đơn thành công');
      setShowInvoiceModal(false);
      setCart([]);
      setCustomerData({ customer_name: '', customer_phone: '', customer_address: '' });
      fetchInvoices();
      fetchProducts();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Có lỗi xảy ra');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const viewInvoiceDetail = async (invoice) => {
    try {
      const response = await axios.get(`/api/sales/invoices/${invoice.id}`);
      setSelectedInvoice(response.data);
      setShowInvoiceDetail(true);
    } catch (error) {
      console.error('Error fetching invoice detail:', error);
    }
  };

  const filteredProducts = products.filter(p =>
    p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.product_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="sale-management">
      <div className="page-header">
        <h1>Quản lý bán hàng</h1>
        <button onClick={() => setShowInvoiceModal(true)} className="btn btn-primary">
          Tạo hóa đơn mới
        </button>
      </div>

      {message && (
        <div className={`alert ${message.includes('thành công') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      <div className="sale-content">
        <div className="product-search-section">
          <h2>Tra cứu sản phẩm</h2>
          <div className="search-box">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="product-list">
            {filteredProducts.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-info">
                  <h4>{product.product_name}</h4>
                  <p>Mã: {product.product_code}</p>
                  <p>Giá: {parseInt(product.sale_price).toLocaleString('vi-VN')} đ</p>
                  <p>Tồn kho: {product.quantity}</p>
                </div>
                <button
                  onClick={() => addToCart(product)}
                  className="btn btn-primary"
                  disabled={product.quantity === 0}
                >
                  Thêm vào giỏ
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="invoice-list-section">
          <h2>Danh sách hóa đơn</h2>
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Số HĐ</th>
                  <th>Ngày bán</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center' }}>Chưa có hóa đơn</td>
                  </tr>
                ) : (
                  invoices.map(invoice => (
                    <tr key={invoice.id}>
                      <td>{invoice.invoice_number}</td>
                      <td>{new Date(invoice.sale_date).toLocaleDateString('vi-VN')}</td>
                      <td>{invoice.customer_name || 'Khách lẻ'}</td>
                      <td>{parseInt(invoice.total_amount).toLocaleString('vi-VN')} đ</td>
                      <td>
                        <button
                          onClick={() => viewInvoiceDetail(invoice)}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                        >
                          Xem chi tiết
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showInvoiceModal && (
        <div className="modal">
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h2>Tạo hóa đơn mới</h2>
              <button className="close-btn" onClick={() => setShowInvoiceModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateInvoice}>
              <div className="invoice-form">
                <div className="customer-section">
                  <h3>Thông tin khách hàng</h3>
                  <div className="form-group">
                    <label>Tên khách hàng</label>
                    <input
                      type="text"
                      value={customerData.customer_name}
                      onChange={(e) => setCustomerData({ ...customerData, customer_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Số điện thoại</label>
                    <input
                      type="text"
                      value={customerData.customer_phone}
                      onChange={(e) => setCustomerData({ ...customerData, customer_phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Địa chỉ</label>
                    <input
                      type="text"
                      value={customerData.customer_address}
                      onChange={(e) => setCustomerData({ ...customerData, customer_address: e.target.value })}
                    />
                  </div>
                </div>

                <div className="cart-section">
                  <h3>Giỏ hàng</h3>
                  {cart.length === 0 ? (
                    <p>Chưa có sản phẩm trong giỏ hàng</p>
                  ) : (
                    <>
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Sản phẩm</th>
                            <th>Đơn giá</th>
                            <th>Số lượng</th>
                            <th>Thành tiền</th>
                            <th>Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cart.map(item => (
                            <tr key={item.product_id}>
                              <td>{item.product_name}</td>
                              <td>{parseInt(item.unit_price).toLocaleString('vi-VN')} đ</td>
                              <td>
                                <input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) => updateCartQuantity(item.product_id, parseInt(e.target.value))}
                                  min="1"
                                  style={{ width: '60px', padding: '5px' }}
                                />
                              </td>
                              <td>{(item.unit_price * item.quantity).toLocaleString('vi-VN')} đ</td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(item.product_id, 0)}
                                  className="btn btn-danger"
                                  style={{ padding: '5px 10px', fontSize: '12px' }}
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="cart-total">
                        <strong>Tổng cộng: {getTotalAmount().toLocaleString('vi-VN')} đ</strong>
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowInvoiceModal(false)} className="btn btn-secondary">
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={cart.length === 0}>
                  Tạo hóa đơn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showInvoiceDetail && selectedInvoice && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Chi tiết hóa đơn: {selectedInvoice.invoice_number}</h2>
              <button className="close-btn" onClick={() => setShowInvoiceDetail(false)}>×</button>
            </div>
            <div className="invoice-detail">
              <p><strong>Ngày bán:</strong> {new Date(selectedInvoice.sale_date).toLocaleString('vi-VN')}</p>
              <p><strong>Nhân viên:</strong> {selectedInvoice.employee_name}</p>
              {selectedInvoice.customer_name && (
                <>
                  <p><strong>Khách hàng:</strong> {selectedInvoice.customer_name}</p>
                  {selectedInvoice.customer_phone && <p><strong>Điện thoại:</strong> {selectedInvoice.customer_phone}</p>}
                </>
              )}
              <h3>Chi tiết sản phẩm:</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Số lượng</th>
                    <th>Đơn giá</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items?.map((item, index) => (
                    <tr key={index}>
                      <td>{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>{parseInt(item.unit_price).toLocaleString('vi-VN')} đ</td>
                      <td>{parseInt(item.total_price).toLocaleString('vi-VN')} đ</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="invoice-total">
                <strong>Tổng cộng: {parseInt(selectedInvoice.total_amount).toLocaleString('vi-VN')} đ</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SaleManagement;

