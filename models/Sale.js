const db = require('./database');

class Sale {
  static async createInvoice(invoiceData) {
    const { invoice_number, customer_id, employee_id, items } = invoiceData;
    
    return new Promise((resolve, reject) => {
      db.getDb().run('BEGIN TRANSACTION');
      
      // Calculate total
      let totalAmount = 0;
      items.forEach(item => {
        totalAmount += item.quantity * item.unit_price;
      });
      
      // Create invoice
      db.getDb().run(
        `INSERT INTO invoices (invoice_number, customer_id, employee_id, total_amount)
         VALUES (?, ?, ?, ?)`,
        [invoice_number, customer_id || null, employee_id, totalAmount],
        function(err) {
          if (err) {
            db.getDb().run('ROLLBACK');
            reject(err);
            return;
          }
          
          const invoiceId = this.lastID;
          let itemsCompleted = 0;
          let hasError = false;
          
          if (items.length === 0) {
            db.getDb().run('COMMIT');
            resolve({ id: invoiceId, invoice_number, total_amount: totalAmount });
            return;
          }
          
          // Insert invoice items and update product quantities
          items.forEach((item, index) => {
            db.getDb().run(
              `INSERT INTO invoice_items (invoice_id, product_id, quantity, unit_price, total_price)
               VALUES (?, ?, ?, ?, ?)`,
              [invoiceId, item.product_id, item.quantity, item.unit_price, item.quantity * item.unit_price],
              (err2) => {
                if (err2) {
                  hasError = true;
                  db.getDb().run('ROLLBACK');
                  reject(err2);
                  return;
                }
                
                // Update product quantity
                db.getDb().run(
                  'UPDATE products SET quantity = quantity - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                  [item.quantity, item.product_id],
                  (err3) => {
                    if (err3) {
                      hasError = true;
                      db.getDb().run('ROLLBACK');
                      reject(err3);
                      return;
                    }
                    
                    itemsCompleted++;
                    if (itemsCompleted === items.length && !hasError) {
                      db.getDb().run('COMMIT');
                      resolve({ id: invoiceId, invoice_number, total_amount: totalAmount });
                    }
                  }
                );
              }
            );
          });
        }
      );
    });
  }

  static async findAll(filters = {}) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT i.*, 
               e.full_name as employee_name,
               c.customer_name
        FROM invoices i
        LEFT JOIN employees e ON i.employee_id = e.id
        LEFT JOIN customers c ON i.customer_id = c.id
        WHERE 1=1
      `;
      let params = [];
      
      if (filters.startDate) {
        query += ' AND DATE(i.sale_date) >= ?';
        params.push(filters.startDate);
      }
      
      if (filters.endDate) {
        query += ' AND DATE(i.sale_date) <= ?';
        params.push(filters.endDate);
      }
      
      if (filters.employeeId) {
        query += ' AND i.employee_id = ?';
        params.push(filters.employeeId);
      }
      
      query += ' ORDER BY i.sale_date DESC';
      
      db.getDb().all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      db.getDb().get(
        `SELECT i.*, 
                e.full_name as employee_name,
                c.customer_name, c.phone as customer_phone, c.address as customer_address
         FROM invoices i
         LEFT JOIN employees e ON i.employee_id = e.id
         LEFT JOIN customers c ON i.customer_id = c.id
         WHERE i.id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async getInvoiceItems(invoiceId) {
    return new Promise((resolve, reject) => {
      db.getDb().all(
        `SELECT ii.*, p.product_name, p.product_code
         FROM invoice_items ii
         JOIN products p ON ii.product_id = p.id
         WHERE ii.invoice_id = ?`,
        [invoiceId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  static async createOrFindCustomer(customerData) {
    const { customer_name, phone, address } = customerData;
    
    return new Promise((resolve, reject) => {
      // Try to find existing customer by phone
      if (phone) {
        db.getDb().get(
          'SELECT * FROM customers WHERE phone = ?',
          [phone],
          (err, row) => {
            if (err) {
              reject(err);
              return;
            }
            
            if (row) {
              resolve(row);
            } else {
              // Create new customer
              db.getDb().run(
                'INSERT INTO customers (customer_name, phone, address) VALUES (?, ?, ?)',
                [customer_name, phone, address || null],
                function(err2) {
                  if (err2) reject(err2);
                  else resolve({ id: this.lastID, customer_name, phone, address });
                }
              );
            }
          }
        );
      } else {
        // Create new customer without phone
        db.getDb().run(
          'INSERT INTO customers (customer_name, phone, address) VALUES (?, ?, ?)',
          [customer_name, null, address || null],
          function(err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, customer_name, phone: null, address });
          }
        );
      }
    });
  }

  static async generateInvoiceNumber() {
    return new Promise((resolve, reject) => {
      const date = new Date();
      const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
      
      db.getDb().get(
        'SELECT COUNT(*) as count FROM invoices WHERE invoice_number LIKE ?',
        [`HD${dateStr}%`],
        (err, row) => {
          if (err) {
            reject(err);
            return;
          }
          
          const sequence = (row.count + 1).toString().padStart(4, '0');
          resolve(`HD${dateStr}${sequence}`);
        }
      );
    });
  }
}

module.exports = Sale;

