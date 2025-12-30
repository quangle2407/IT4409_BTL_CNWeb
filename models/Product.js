const db = require('./database');

class Product {
  static async findAll(searchTerm = '', category = '') {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM products';
      let conditions = [];
      let params = [];
      
      if (searchTerm) {
        conditions.push('(product_name LIKE ? OR product_code LIKE ?)');
        params.push(`%${searchTerm}%`, `%${searchTerm}%`);
      }
      
      if (category) {
        conditions.push('category = ?');
        params.push(category);
      }
      
      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      
      query += ' ORDER BY created_at DESC';
      
      db.getDb().all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      db.getDb().get(
        'SELECT * FROM products WHERE id = ?',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByCode(productCode) {
    return new Promise((resolve, reject) => {
      db.getDb().get(
        'SELECT * FROM products WHERE product_code = ?',
        [productCode],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async create(productData) {
    const { product_code, product_name, category, quantity, import_price, sale_price } = productData;
    
    return new Promise((resolve, reject) => {
      db.getDb().run(
        `INSERT INTO products (product_code, product_name, category, quantity, import_price, sale_price)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [product_code, product_name, category || null, quantity || 0, import_price, sale_price],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...productData });
        }
      );
    });
  }

  static async update(id, productData) {
    const { product_name, category, quantity, import_price, sale_price } = productData;
    
    return new Promise((resolve, reject) => {
      db.getDb().run(
        `UPDATE products 
         SET product_name = ?, category = ?, quantity = ?, import_price = ?, sale_price = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [product_name, category, quantity, import_price, sale_price, id],
        function(err) {
          if (err) reject(err);
          else resolve({ id, ...productData });
        }
      );
    });
  }

  static async delete(id) {
    return new Promise((resolve, reject) => {
      db.getDb().run('DELETE FROM products WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes > 0 });
      });
    });
  }

  static async updateQuantity(id, quantityChange, transactionType, employeeId = null) {
    return new Promise((resolve, reject) => {
      db.getDb().run('BEGIN TRANSACTION');
      
      // Update product quantity
      db.getDb().run(
        'UPDATE products SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [quantityChange, id],
        (err) => {
          if (err) {
            db.getDb().run('ROLLBACK');
            reject(err);
            return;
          }
          
          // Record inventory transaction
          db.getDb().run(
            'INSERT INTO inventory_transactions (product_id, transaction_type, quantity, employee_id) VALUES (?, ?, ?, ?)',
            [id, transactionType, quantityChange, employeeId],
            (err2) => {
              if (err2) {
                db.getDb().run('ROLLBACK');
                reject(err2);
              } else {
                db.getDb().run('COMMIT');
                resolve({ success: true });
              }
            }
          );
        }
      );
    });
  }

  static async getLowStock(threshold = 10) {
    return new Promise((resolve, reject) => {
      db.getDb().all(
        'SELECT * FROM products WHERE quantity <= ? ORDER BY quantity ASC',
        [threshold],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }
}

module.exports = Product;

