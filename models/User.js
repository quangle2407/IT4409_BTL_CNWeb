const db = require('./database');
const bcrypt = require('bcryptjs');

class User {
  static async findByUsername(username) {
    return new Promise((resolve, reject) => {
      db.getDb().get(
        'SELECT * FROM users WHERE username = ?',
        [username],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      db.getDb().get(
        'SELECT id, username, role, employee_id FROM users WHERE id = ?',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async create(userData) {
    const { username, password, role, employee_id } = userData;
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    return new Promise((resolve, reject) => {
      db.getDb().run(
        'INSERT INTO users (username, password, role, employee_id) VALUES (?, ?, ?, ?)',
        [username, hashedPassword, role || 'employee', employee_id || null],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, username, role });
        }
      );
    });
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compareSync(plainPassword, hashedPassword);
  }
}

module.exports = User;

