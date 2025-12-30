const db = require('./database');

class Employee {
  static async findAll(searchTerm = '') {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM employees';
      let params = [];
      
      if (searchTerm) {
        query += ' WHERE full_name LIKE ? OR employee_code LIKE ?';
        params = [`%${searchTerm}%`, `%${searchTerm}%`];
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
        'SELECT * FROM employees WHERE id = ?',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByCode(employeeCode) {
    return new Promise((resolve, reject) => {
      db.getDb().get(
        'SELECT * FROM employees WHERE employee_code = ?',
        [employeeCode],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async create(employeeData) {
    const { employee_code, full_name, phone, address, birth_year, gender, shift } = employeeData;
    
    return new Promise((resolve, reject) => {
      db.getDb().run(
        `INSERT INTO employees (employee_code, full_name, phone, address, birth_year, gender, shift)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [employee_code, full_name, phone || null, address || null, birth_year || null, gender || null, shift || null],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, ...employeeData });
        }
      );
    });
  }

  static async update(id, employeeData) {
    const { full_name, phone, address, birth_year, gender, shift } = employeeData;
    
    return new Promise((resolve, reject) => {
      db.getDb().run(
        `UPDATE employees 
         SET full_name = ?, phone = ?, address = ?, birth_year = ?, gender = ?, shift = ?
         WHERE id = ?`,
        [full_name, phone, address, birth_year, gender, shift, id],
        function(err) {
          if (err) reject(err);
          else resolve({ id, ...employeeData });
        }
      );
    });
  }

  static async delete(id) {
    return new Promise((resolve, reject) => {
      db.getDb().run('DELETE FROM employees WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes > 0 });
      });
    });
  }
}

module.exports = Employee;

