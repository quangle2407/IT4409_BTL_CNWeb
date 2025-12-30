const db = require('./database');

class Report {
  static async getRevenueStats(startDate, endDate) {
    return new Promise((resolve, reject) => {
      db.getDb().all(
        `SELECT 
          DATE(sale_date) as date,
          COUNT(*) as invoice_count,
          SUM(total_amount) as total_revenue,
          SUM((SELECT SUM(quantity) FROM invoice_items WHERE invoice_id = invoices.id)) as total_quantity
         FROM invoices
         WHERE DATE(sale_date) >= ? AND DATE(sale_date) <= ?
         GROUP BY DATE(sale_date)
         ORDER BY date DESC`,
        [startDate, endDate],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  static async getTotalRevenue(startDate, endDate) {
    return new Promise((resolve, reject) => {
      db.getDb().get(
        `SELECT 
          COUNT(*) as total_invoices,
          SUM(total_amount) as total_revenue,
          SUM((SELECT SUM(quantity) FROM invoice_items WHERE invoice_id = invoices.id)) as total_products_sold
         FROM invoices
         WHERE DATE(sale_date) >= ? AND DATE(sale_date) <= ?`,
        [startDate, endDate],
        (err, row) => {
          if (err) reject(err);
          else resolve(row || { total_invoices: 0, total_revenue: 0, total_products_sold: 0 });
        }
      );
    });
  }

  static async getInventoryTransactions(startDate, endDate) {
    return new Promise((resolve, reject) => {
      db.getDb().all(
        `SELECT 
          it.*,
          p.product_name,
          p.product_code,
          e.full_name as employee_name
         FROM inventory_transactions it
         JOIN products p ON it.product_id = p.id
         LEFT JOIN employees e ON it.employee_id = e.id
         WHERE DATE(it.created_at) >= ? AND DATE(it.created_at) <= ?
         ORDER BY it.created_at DESC`,
        [startDate, endDate],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  static async getTopSellingProducts(startDate, endDate, limit = 10) {
    return new Promise((resolve, reject) => {
      db.getDb().all(
        `SELECT 
          p.id,
          p.product_code,
          p.product_name,
          SUM(ii.quantity) as total_sold,
          SUM(ii.total_price) as total_revenue
         FROM invoice_items ii
         JOIN invoices i ON ii.invoice_id = i.id
         JOIN products p ON ii.product_id = p.id
         WHERE DATE(i.sale_date) >= ? AND DATE(i.sale_date) <= ?
         GROUP BY p.id
         ORDER BY total_sold DESC
         LIMIT ?`,
        [startDate, endDate, limit],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  static async getEmployeeSales(startDate, endDate) {
    return new Promise((resolve, reject) => {
      db.getDb().all(
        `SELECT 
          e.id,
          e.full_name,
          e.employee_code,
          COUNT(i.id) as invoice_count,
          SUM(i.total_amount) as total_sales
         FROM employees e
         LEFT JOIN invoices i ON e.id = i.employee_id 
           AND DATE(i.sale_date) >= ? AND DATE(i.sale_date) <= ?
         GROUP BY e.id
         ORDER BY total_sales DESC`,
        [startDate, endDate],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }
}

module.exports = Report;

