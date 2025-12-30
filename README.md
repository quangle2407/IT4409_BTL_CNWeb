# Hệ thống Quản lý Cửa hàng Đồng hồ/Phụ kiện

Hệ thống quản lý cửa hàng được xây dựng với Node.js và React.js theo mô hình MVC trong một project duy nhất.

## Cấu trúc Project

```
CRUD_PHONE/
├── models/              # Models (Database models)
│   ├── database.js
│   ├── User.js
│   ├── Employee.js
│   ├── Product.js
│   ├── Sale.js
│   └── Report.js
├── controllers/         # Controllers (Business logic)
│   ├── authController.js
│   ├── employeeController.js
│   ├── productController.js
│   ├── saleController.js
│   └── reportController.js
├── routes/              # Routes (API endpoints)
│   ├── authRoutes.js
│   ├── employeeRoutes.js
│   ├── productRoutes.js
│   ├── saleRoutes.js
│   └── reportRoutes.js
├── middleware/          # Middleware
│   └── auth.js
├── client/              # React Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── App.js
│   └── public/
├── server.js            # Entry point
└── package.json
```

## Cài đặt

1. Cài đặt dependencies cho backend:
```bash
npm install
```

2. Cài đặt dependencies cho frontend:
```bash
cd client
npm install
cd ..
```

## Chạy ứng dụng

### Development mode:
```bash
npm run dev
```

### Production mode:
1. Build React app:
```bash
cd client
npm run build
cd ..
```

2. Chạy server:
```bash
npm start
```

Ứng dụng sẽ chạy tại: http://localhost:3000

## Tài khoản mặc định

- **Username:** admin
- **Password:** admin123
- **Role:** manager (Quản lý)

## Chức năng

### 1. Đăng nhập và Đăng xuất
- Xác thực người dùng
- Phân quyền theo vai trò (Quản lý / Nhân viên)

### 2. Quản lý nhân sự (Chỉ Quản lý)
- Thêm, sửa, xóa nhân viên
- Tìm kiếm nhân viên
- Quản lý thông tin: mã NV, họ tên, SĐT, địa chỉ, năm sinh, giới tính, ca làm

### 3. Quản lý Sản phẩm & Kho
- **Quản lý:** Thêm, sửa, xóa sản phẩm
- **Nhân viên:** Xem danh sách sản phẩm
- Quản lý tồn kho, nhập/xuất hàng
- Phân loại sản phẩm
- Cảnh báo hàng sắp hết

### 4. Quản lý Bán hàng
- Tạo hóa đơn bán hàng
- Tra cứu sản phẩm
- Quản lý thông tin khách hàng
- Xem lịch sử hóa đơn

### 5. Báo cáo & Thống kê (Chỉ Quản lý)
- Thống kê doanh thu theo ngày
- Thống kê nhập - xuất kho
- Top sản phẩm bán chạy
- Doanh số theo nhân viên

## Phân quyền

- **Quản lý (Manager):** Toàn quyền truy cập tất cả chức năng
- **Nhân viên (Employee):** Chỉ truy cập chức năng bán hàng và xem sản phẩm

## Công nghệ sử dụng

- **Backend:** Node.js, Express.js, SQLite
- **Frontend:** React.js, React Router
- **Authentication:** JWT
- **Database:** SQLite

## Lưu ý

- Database SQLite sẽ được tạo tự động khi chạy lần đầu
- File database: `store.db` (sẽ được tạo trong thư mục gốc)
- Thay đổi JWT_SECRET trong file `.env` khi deploy production

