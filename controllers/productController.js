const Product = require('../models/Product');

const getAllProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    const products = await Product.findAll(search || '', category || '');
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const createProduct = async (req, res) => {
  try {
    const { product_code, product_name, category, quantity, import_price, sale_price } = req.body;
    
    if (!product_code || !product_name || !import_price || !sale_price) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin bắt buộc' });
    }
    
    // Check if product code exists
    const existing = await Product.findByCode(product_code);
    if (existing) {
      return res.status(400).json({ message: 'Mã sản phẩm đã tồn tại' });
    }
    
    const product = await Product.create({
      product_code,
      product_name,
      category,
      quantity: quantity || 0,
      import_price,
      sale_price
    });
    
    res.status(201).json({ message: 'Thêm sản phẩm thành công', product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { product_name, category, quantity, import_price, sale_price } = req.body;
    
    if (!product_name || !import_price || !sale_price) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin bắt buộc' });
    }
    
    const product = await Product.update(id, {
      product_name,
      category,
      quantity,
      import_price,
      sale_price
    });
    
    res.json({ message: 'Cập nhật sản phẩm thành công', product });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Product.delete(id);
    
    if (!result.deleted) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    
    res.json({ message: 'Xóa sản phẩm thành công' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const getLowStock = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;
    const products = await Product.getLowStock(threshold);
    res.json(products);
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const updateInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity_change, transaction_type } = req.body;
    
    if (!quantity_change || !transaction_type) {
      return res.status(400).json({ message: 'Vui lòng cung cấp số lượng và loại giao dịch' });
    }
    
    const result = await Product.updateQuantity(
      id,
      quantity_change,
      transaction_type,
      req.user.employee_id || null
    );
    
    res.json({ message: 'Cập nhật tồn kho thành công', result });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStock,
  updateInventory
};

