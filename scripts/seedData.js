const db = require('../models/database');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    await db.init();
    const database = db.getDb();

    console.log('Bắt đầu thêm dữ liệu mẫu...');

    // 1. Thêm nhân viên
    const employees = [
      {
        employee_code: 'NV001',
        full_name: 'Nguyễn Văn An',
        phone: '0901234567',
        address: '123 Đường ABC, Quận 1, TP.HCM',
        birth_year: 1990,
        gender: 'Nam',
        shift: 'Ca 1'
      },
      {
        employee_code: 'NV002',
        full_name: 'Trần Thị Bình',
        phone: '0902345678',
        address: '456 Đường XYZ, Quận 2, TP.HCM',
        birth_year: 1992,
        gender: 'Nữ',
        shift: 'Ca 1'
      },
      {
        employee_code: 'NV003',
        full_name: 'Lê Văn Cường',
        phone: '0903456789',
        address: '789 Đường DEF, Quận 3, TP.HCM',
        birth_year: 1988,
        gender: 'Nam',
        shift: 'Ca 2'
      },
      {
        employee_code: 'NV004',
        full_name: 'Phạm Thị Dung',
        phone: '0904567890',
        address: '321 Đường GHI, Quận 4, TP.HCM',
        birth_year: 1995,
        gender: 'Nữ',
        shift: 'Ca 2'
      },
      {
        employee_code: 'NV005',
        full_name: 'Hoàng Văn Em',
        phone: '0905678901',
        address: '654 Đường JKL, Quận 5, TP.HCM',
        birth_year: 1991,
        gender: 'Nam',
        shift: 'Ca 1'
      },
      {
        employee_code: 'NV006',
        full_name: 'Vũ Thị Phương',
        phone: '0906789012',
        address: '987 Đường MNO, Quận 6, TP.HCM',
        birth_year: 1993,
        gender: 'Nữ',
        shift: 'Ca 1'
      },
      {
        employee_code: 'NV007',
        full_name: 'Đỗ Văn Giang',
        phone: '0907890123',
        address: '147 Đường PQR, Quận 7, TP.HCM',
        birth_year: 1989,
        gender: 'Nam',
        shift: 'Ca 2'
      },
      {
        employee_code: 'NV008',
        full_name: 'Bùi Thị Hoa',
        phone: '0908901234',
        address: '258 Đường STU, Quận 8, TP.HCM',
        birth_year: 1994,
        gender: 'Nữ',
        shift: 'Ca 2'
      }
    ];

    console.log('Đang thêm nhân viên...');
    for (const emp of employees) {
      await new Promise((resolve, reject) => {
        database.run(
          `INSERT OR IGNORE INTO employees (employee_code, full_name, phone, address, birth_year, gender, shift)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [emp.employee_code, emp.full_name, emp.phone, emp.address, emp.birth_year, emp.gender, emp.shift],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
    }
    console.log(`Đã thêm ${employees.length} nhân viên`);

    // 2. Thêm tài khoản nhân viên
    console.log('Đang thêm tài khoản nhân viên...');
    const hashedPassword = bcrypt.hashSync('123456', 10);
    
    // Tạo tài khoản cho nhân viên đầu tiên
    await new Promise((resolve, reject) => {
      database.get('SELECT id FROM employees WHERE employee_code = ?', ['NV001'], (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        if (row) {
          database.run(
            'INSERT OR IGNORE INTO users (username, password, role, employee_id) VALUES (?, ?, ?, ?)',
            ['nhanvien1', hashedPassword, 'employee', row.id],
            (err2) => {
              if (err2) reject(err2);
              else resolve();
            }
          );
        } else {
          resolve();
        }
      });
    });
    console.log('Đã thêm tài khoản nhân viên (username: nhanvien1, password: 123456)');

    // 3. Thêm sản phẩm
    const products = [
      {
        product_code: 'SP001',
        product_name: 'Đồng hồ Casio Edifice EFR-526L',
        category: 'Đồng hồ',
        quantity: 15,
        import_price: 2500000,
        sale_price: 3200000
      },
      {
        product_code: 'SP002',
        product_name: 'Đồng hồ Citizen Eco-Drive BM8180',
        category: 'Đồng hồ',
        quantity: 12,
        import_price: 3500000,
        sale_price: 4500000
      },
      {
        product_code: 'SP003',
        product_name: 'Đồng hồ Seiko 5 SNK809',
        category: 'Đồng hồ',
        quantity: 8,
        import_price: 4000000,
        sale_price: 5200000
      },
      {
        product_code: 'SP004',
        product_name: 'Đồng hồ Orient Bambino',
        category: 'Đồng hồ',
        quantity: 10,
        import_price: 4500000,
        sale_price: 5800000
      },
      {
        product_code: 'SP005',
        product_name: 'Dây đeo da thật màu nâu',
        category: 'Dây đeo',
        quantity: 25,
        import_price: 300000,
        sale_price: 450000
      },
      {
        product_code: 'SP006',
        product_name: 'Dây đeo kim loại không gỉ',
        category: 'Dây đeo',
        quantity: 20,
        import_price: 400000,
        sale_price: 600000
      },
      {
        product_code: 'SP007',
        product_name: 'Dây đeo cao su thể thao',
        category: 'Dây đeo',
        quantity: 30,
        import_price: 250000,
        sale_price: 380000
      },
      {
        product_code: 'SP008',
        product_name: 'Hộp đựng đồng hồ cao cấp',
        category: 'Phụ kiện',
        quantity: 18,
        import_price: 500000,
        sale_price: 750000
      },
      {
        product_code: 'SP009',
        product_name: 'Máy vệ sinh đồng hồ chuyên dụng',
        category: 'Phụ kiện',
        quantity: 5,
        import_price: 800000,
        sale_price: 1200000
      },
      {
        product_code: 'SP010',
        product_name: 'Đồng hồ thông minh Xiaomi Mi Band 8',
        category: 'Đồng hồ',
        quantity: 22,
        import_price: 2000000,
        sale_price: 2800000
      },
      {
        product_code: 'SP011',
        product_name: 'Đồng hồ G-Shock GA-2100',
        category: 'Đồng hồ',
        quantity: 6,
        import_price: 5500000,
        sale_price: 7200000
      },
      {
        product_code: 'SP012',
        product_name: 'Dây đeo da cá sấu cao cấp',
        category: 'Dây đeo',
        quantity: 12,
        import_price: 1200000,
        sale_price: 1800000
      },
      {
        product_code: 'SP013',
        product_name: 'Pin đồng hồ CR2032 (10 viên)',
        category: 'Phụ kiện',
        quantity: 50,
        import_price: 150000,
        sale_price: 250000
      },
      {
        product_code: 'SP014',
        product_name: 'Đồng hồ Tissot T-Classic',
        category: 'Đồng hồ',
        quantity: 4,
        import_price: 12000000,
        sale_price: 15000000
      },
      {
        product_code: 'SP015',
        product_name: 'Kính bảo vệ mặt đồng hồ',
        category: 'Phụ kiện',
        quantity: 35,
        import_price: 200000,
        sale_price: 350000
      }
    ];

    console.log('Đang thêm sản phẩm...');
    for (const product of products) {
      await new Promise((resolve, reject) => {
        database.run(
          `INSERT OR IGNORE INTO products (product_code, product_name, category, quantity, import_price, sale_price)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            product.product_code,
            product.product_name,
            product.category,
            product.quantity,
            product.import_price,
            product.sale_price
          ],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
    }
    console.log(`Đã thêm ${products.length} sản phẩm`);

    // 4. Thêm khách hàng mẫu
    const customers = [
      {
        customer_name: 'Nguyễn Văn Khách',
        phone: '0912345678',
        address: '111 Đường Khách Hàng, Quận 1, TP.HCM'
      },
      {
        customer_name: 'Trần Thị Mua',
        phone: '0923456789',
        address: '222 Đường Mua Hàng, Quận 2, TP.HCM'
      },
      {
        customer_name: 'Lê Văn Tiêu',
        phone: '0934567890',
        address: '333 Đường Tiêu Dùng, Quận 3, TP.HCM'
      }
    ];

    console.log('Đang thêm khách hàng...');
    for (const customer of customers) {
      await new Promise((resolve, reject) => {
        database.run(
          'INSERT OR IGNORE INTO customers (customer_name, phone, address) VALUES (?, ?, ?)',
          [customer.customer_name, customer.phone, customer.address],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
    }
    console.log(`Đã thêm ${customers.length} khách hàng`);

    // 5. Thêm một số hóa đơn mẫu (nếu có nhân viên)
    console.log('Đang thêm hóa đơn mẫu...');
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    // Lấy ID nhân viên đầu tiên
    const firstEmployee = await new Promise((resolve, reject) => {
      database.get('SELECT id FROM employees LIMIT 1', (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (firstEmployee) {
      // Lấy một số sản phẩm
      const sampleProducts = await new Promise((resolve, reject) => {
        database.all('SELECT id, sale_price FROM products LIMIT 5', (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        });
      });

      if (sampleProducts.length >= 2) {
        // Hóa đơn 1
        const invoice1Number = `HD${today.toISOString().slice(0, 10).replace(/-/g, '')}0001`;
        const invoice1Total = sampleProducts[0].sale_price * 2 + sampleProducts[1].sale_price;
        
        await new Promise((resolve, reject) => {
          database.run(
            'INSERT OR IGNORE INTO invoices (invoice_number, customer_id, employee_id, total_amount, sale_date) VALUES (?, ?, ?, ?, ?)',
            [invoice1Number, null, firstEmployee.id, invoice1Total, today.toISOString()],
            function(err) {
              if (err) {
                reject(err);
                return;
              }
              const invoiceId = this.lastID;
              
              // Thêm items
              database.run(
                'INSERT INTO invoice_items (invoice_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                [invoiceId, sampleProducts[0].id, 2, sampleProducts[0].sale_price, sampleProducts[0].sale_price * 2],
                () => {}
              );
              database.run(
                'INSERT INTO invoice_items (invoice_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                [invoiceId, sampleProducts[1].id, 1, sampleProducts[1].sale_price, sampleProducts[1].sale_price],
                () => {}
              );
              
              // Cập nhật số lượng sản phẩm
              database.run('UPDATE products SET quantity = quantity - 2 WHERE id = ?', [sampleProducts[0].id], () => {});
              database.run('UPDATE products SET quantity = quantity - 1 WHERE id = ?', [sampleProducts[1].id], () => {});
              
              resolve();
            }
          );
        });

        // Hóa đơn 2 (hôm qua)
        if (sampleProducts.length >= 3) {
          const invoice2Number = `HD${yesterday.toISOString().slice(0, 10).replace(/-/g, '')}0001`;
          const invoice2Total = sampleProducts[2].sale_price;
          
          await new Promise((resolve, reject) => {
            database.run(
              'INSERT OR IGNORE INTO invoices (invoice_number, customer_id, employee_id, total_amount, sale_date) VALUES (?, ?, ?, ?, ?)',
              [invoice2Number, null, firstEmployee.id, invoice2Total, yesterday.toISOString()],
              function(err) {
                if (err) {
                  reject(err);
                  return;
                }
                const invoiceId = this.lastID;
                
                database.run(
                  'INSERT INTO invoice_items (invoice_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                  [invoiceId, sampleProducts[2].id, 1, sampleProducts[2].sale_price, sampleProducts[2].sale_price],
                  () => {}
                );
                
                database.run('UPDATE products SET quantity = quantity - 1 WHERE id = ?', [sampleProducts[2].id], () => {});
                
                resolve();
              }
            );
          });
        }

        console.log('Đã thêm 2 hóa đơn mẫu');
      }
    }

    console.log('\n✅ Hoàn thành thêm dữ liệu mẫu!');
    console.log('\nTài khoản đăng nhập:');
    console.log('- Quản lý: admin / admin123');
    console.log('- Nhân viên: nhanvien1 / 123456');
    
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi thêm dữ liệu:', error);
    process.exit(1);
  }
};

seedData();

