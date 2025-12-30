import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './ProductManagement.css';

const ProductManagement = () => {
  const { user } = useContext(AuthContext);
  const isManager = user?.role === 'manager';
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    product_code: '',
    product_name: '',
    category: '',
    quantity: 0,
    import_price: '',
    sale_price: ''
  });
  const [inventoryData, setInventoryData] = useState({
    quantity_change: '',
    transaction_type: 'import'
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, category]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products', {
        params: { search: searchTerm, category }
      });
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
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
      const submitData = {
        ...formData,
        quantity: parseInt(formData.quantity) || 0,
        import_price: parseFloat(formData.import_price),
        sale_price: parseFloat(formData.sale_price)
      };

      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct.id}`, submitData);
        setMessage('Cập nhật sản phẩm thành công');
      } else {
        await axios.post('/api/products', submitData);
        setMessage('Thêm sản phẩm thành công');
      }
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Có lỗi xảy ra');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      product_code: product.product_code,
      product_name: product.product_name,
      category: product.category || '',
      quantity: product.quantity,
      import_price: product.import_price,
      sale_price: product.sale_price
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      try {
        await axios.delete(`/api/products/${id}`);
        setMessage('Xóa sản phẩm thành công');
        fetchProducts();
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage(error.response?.data?.message || 'Có lỗi xảy ra');
        setTimeout(() => setMessage(''), 3000);
      }
    }
  };

  const handleUpdateInventory = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/products/${selectedProduct.id}/inventory`, {
        quantity_change: parseInt(inventoryData.quantity_change),
        transaction_type: inventoryData.transaction_type
      });
      setMessage('Cập nhật tồn kho thành công');
      setShowInventoryModal(false);
      setSelectedProduct(null);
      setInventoryData({ quantity_change: '', transaction_type: 'import' });
      fetchProducts();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Có lỗi xảy ra');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    resetForm();
    setShowModal(true);
  };

  const openInventoryModal = (product) => {
    setSelectedProduct(product);
    setInventoryData({ quantity_change: '', transaction_type: 'import' });
    setShowInventoryModal(true);
  };

  const resetForm = () => {
    setFormData({
      product_code: '',
      product_name: '',
      category: '',
      quantity: 0,
      import_price: '',
      sale_price: ''
    });
  };

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { text: 'Hết hàng', class: 'stock-out' };
    if (quantity <= 10) return { text: 'Sắp hết', class: 'stock-low' };
    return { text: 'Còn hàng', class: 'stock-ok' };
  };

  return (
    <div className="product-management">
      <div className="page-header">
        <h1>Quản lý sản phẩm & Kho</h1>
        {isManager && (
          <button onClick={openAddModal} className="btn btn-primary">
            Thêm sản phẩm
          </button>
        )}
      </div>

      {message && (
        <div className={`alert ${message.includes('thành công') ? 'alert-success' : 'alert-error'}`}>
          {message}
        </div>
      )}

      <div className="filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
        >
          <option value="">Tất cả danh mục</option>
          <option value="Đồng hồ">Đồng hồ</option>
          <option value="Phụ kiện">Phụ kiện</option>
          <option value="Dây đeo">Dây đeo</option>
          <option value="Khác">Khác</option>
        </select>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Mã SP</th>
              <th>Tên sản phẩm</th>
              <th>Danh mục</th>
              <th>Số lượng</th>
              <th>Giá nhập</th>
              <th>Giá bán</th>
              <th>Trạng thái</th>
              {isManager && <th>Thao tác</th>}
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={isManager ? 8 : 7} style={{ textAlign: 'center' }}>Không có dữ liệu</td>
              </tr>
            ) : (
              products.map((product) => {
                const stockStatus = getStockStatus(product.quantity);
                return (
                  <tr key={product.id}>
                    <td>{product.product_code}</td>
                    <td>{product.product_name}</td>
                    <td>{product.category || '-'}</td>
                    <td>{product.quantity}</td>
                    <td>{parseInt(product.import_price).toLocaleString('vi-VN')} đ</td>
                    <td>{parseInt(product.sale_price).toLocaleString('vi-VN')} đ</td>
                    <td>
                      <span className={`stock-badge ${stockStatus.class}`}>
                        {stockStatus.text}
                      </span>
                    </td>
                    {isManager && (
                      <td>
                        <button
                          onClick={() => handleEdit(product)}
                          className="btn btn-secondary"
                          style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => openInventoryModal(product)}
                          className="btn btn-success"
                          style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        >
                          Nhập/Xuất
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="btn btn-danger"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                        >
                          Xóa
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Mã sản phẩm *</label>
                <input
                  type="text"
                  name="product_code"
                  value={formData.product_code}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingProduct}
                />
              </div>
              <div className="form-group">
                <label>Tên sản phẩm *</label>
                <input
                  type="text"
                  name="product_name"
                  value={formData.product_name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Danh mục</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  <option value="">Chọn danh mục</option>
                  <option value="Đồng hồ">Đồng hồ</option>
                  <option value="Phụ kiện">Phụ kiện</option>
                  <option value="Dây đeo">Dây đeo</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
              <div className="form-group">
                <label>Số lượng</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Giá nhập (VNĐ) *</label>
                <input
                  type="number"
                  name="import_price"
                  value={formData.import_price}
                  onChange={handleInputChange}
                  required
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Giá bán (VNĐ) *</label>
                <input
                  type="number"
                  name="sale_price"
                  value={formData.sale_price}
                  onChange={handleInputChange}
                  required
                  min="0"
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showInventoryModal && selectedProduct && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Cập nhật tồn kho: {selectedProduct.product_name}</h2>
              <button className="close-btn" onClick={() => setShowInventoryModal(false)}>×</button>
            </div>
            <form onSubmit={handleUpdateInventory}>
              <div className="form-group">
                <label>Loại giao dịch</label>
                <select
                  value={inventoryData.transaction_type}
                  onChange={(e) => setInventoryData({ ...inventoryData, transaction_type: e.target.value })}
                >
                  <option value="import">Nhập hàng</option>
                  <option value="export">Xuất hàng</option>
                  <option value="adjustment">Điều chỉnh</option>
                </select>
              </div>
              <div className="form-group">
                <label>Số lượng {inventoryData.transaction_type === 'export' ? '(số âm để giảm)' : ''}</label>
                <input
                  type="number"
                  value={inventoryData.quantity_change}
                  onChange={(e) => setInventoryData({ ...inventoryData, quantity_change: e.target.value })}
                  required
                  min={inventoryData.transaction_type === 'export' ? undefined : '1'}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowInventoryModal(false)} className="btn btn-secondary">
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  Cập nhật
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;

