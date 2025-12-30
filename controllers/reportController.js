const Report = require('../models/Report');

const getRevenueStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Vui lòng cung cấp ngày bắt đầu và ngày kết thúc' });
    }
    
    const stats = await Report.getRevenueStats(startDate, endDate);
    const totals = await Report.getTotalRevenue(startDate, endDate);
    
    res.json({ daily: stats, totals });
  } catch (error) {
    console.error('Get revenue stats error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const getInventoryTransactions = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Vui lòng cung cấp ngày bắt đầu và ngày kết thúc' });
    }
    
    const transactions = await Report.getInventoryTransactions(startDate, endDate);
    res.json(transactions);
  } catch (error) {
    console.error('Get inventory transactions error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const getTopSellingProducts = async (req, res) => {
  try {
    const { startDate, endDate, limit } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Vui lòng cung cấp ngày bắt đầu và ngày kết thúc' });
    }
    
    const products = await Report.getTopSellingProducts(startDate, endDate, parseInt(limit) || 10);
    res.json(products);
  } catch (error) {
    console.error('Get top selling products error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

const getEmployeeSales = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Vui lòng cung cấp ngày bắt đầu và ngày kết thúc' });
    }
    
    const sales = await Report.getEmployeeSales(startDate, endDate);
    res.json(sales);
  } catch (error) {
    console.error('Get employee sales error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

module.exports = {
  getRevenueStats,
  getInventoryTransactions,
  getTopSellingProducts,
  getEmployeeSales
};

