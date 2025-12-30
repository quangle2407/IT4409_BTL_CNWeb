const Sale = require('../models/Sale');

const createInvoice = async (req, res) => {
  try {
    const { customer_name, customer_phone, customer_address, items } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Hóa đơn phải có ít nhất một sản phẩm' });
    }
    
    // Create or find customer
    let customerId = null;
    if (customer_name) {
      const customer = await Sale.createOrFindCustomer({
        customer_name,
        phone: customer_phone,
        address: customer_address
      });
      customerId = customer.id;
    }
    
    // Generate invoice number
    const invoice_number = await Sale.generateInvoiceNumber();
    
    // Create invoice
    const invoice = await Sale.createInvoice({
      invoice_number,
      customer_id: customerId,
      employee_id: req.user.employee_id || 1,
      items
    });
    
    res.status(201).json({ message: 'Tạo hóa đơn thành công', invoice });
  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({ message: 'Lỗi server: ' + error.message });
  }
};

const getAllInvoices = async (req, res) => {
  try {
    const { startDate, endDate, employeeId } = req.query;
    const filters = {};
    
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (employeeId) filters.employeeId = employeeId;
    
    const invoices = await Sale.findAll(filters);
    res.json(invoices);
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Sale.findById(id);
    
    if (!invoice) {
      return res.status(404).json({ message: 'Không tìm thấy hóa đơn' });
    }
    
    const items = await Sale.getInvoiceItems(id);
    res.json({ ...invoice, items });
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

module.exports = {
  createInvoice,
  getAllInvoices,
  getInvoiceById
};

