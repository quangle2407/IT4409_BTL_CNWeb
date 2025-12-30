const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'store.db');

class Database {
  constructor() {
    this.db = null;
  }

  init() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.createTables().then(resolve).catch(reject);
        }
      });
    });
  }

  createTables() {
    return new Promise((resolve, reject) => {
      const queries = [
        // Users table (for authentication)
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'employee',
          employee_id INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        
        // Employees table
        `CREATE TABLE IF NOT EXISTS employees (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          employee_code TEXT UNIQUE NOT NULL,
          full_name TEXT NOT NULL,
          phone TEXT,
          address TEXT,
          birth_year INTEGER,
          gender TEXT,
          shift TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        
        // Products table
        `CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_code TEXT UNIQUE NOT NULL,
          product_name TEXT NOT NULL,
          category TEXT,
          quantity INTEGER DEFAULT 0,
          import_price REAL NOT NULL,
          sale_price REAL NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        
        // Customers table
        `CREATE TABLE IF NOT EXISTS customers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          customer_name TEXT NOT NULL,
          phone TEXT,
          address TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        
        // Invoices table
        `CREATE TABLE IF NOT EXISTS invoices (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          invoice_number TEXT UNIQUE NOT NULL,
          customer_id INTEGER,
          employee_id INTEGER NOT NULL,
          sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
          total_amount REAL NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (customer_id) REFERENCES customers(id),
          FOREIGN KEY (employee_id) REFERENCES employees(id)
        )`,
        
        // Invoice items table
        `CREATE TABLE IF NOT EXISTS invoice_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          invoice_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          quantity INTEGER NOT NULL,
          unit_price REAL NOT NULL,
          total_price REAL NOT NULL,
          FOREIGN KEY (invoice_id) REFERENCES invoices(id),
          FOREIGN KEY (product_id) REFERENCES products(id)
        )`,
        
        // Inventory transactions table
        `CREATE TABLE IF NOT EXISTS inventory_transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL,
          transaction_type TEXT NOT NULL,
          quantity INTEGER NOT NULL,
          employee_id INTEGER,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (product_id) REFERENCES products(id),
          FOREIGN KEY (employee_id) REFERENCES employees(id)
        )`
      ];

      let completed = 0;
      queries.forEach((query) => {
        this.db.run(query, (err) => {
          if (err) {
            console.error('Error creating table:', err);
            reject(err);
          } else {
            completed++;
            if (completed === queries.length) {
              this.insertDefaultData().then(resolve).catch(reject);
            }
          }
        });
      });
    });
  }

  insertDefaultData() {
    return new Promise((resolve, reject) => {
      const bcrypt = require('bcryptjs');
      
      // Check if admin user exists
      this.db.get('SELECT id FROM users WHERE username = ?', ['admin'], (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        
        if (!row) {
          const hashedPassword = bcrypt.hashSync('admin123', 10);
          this.db.run(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            ['admin', hashedPassword, 'manager'],
            (err) => {
              if (err) {
                console.error('Error inserting default admin:', err);
              } else {
                console.log('Default admin user created (username: admin, password: admin123)');
              }
              resolve();
            }
          );
        } else {
          resolve();
        }
      });
    });
  }

  getDb() {
    return this.db;
  }
}

module.exports = new Database();

