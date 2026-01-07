# 📝 Note App - Ứng dụng quản lý ghi chú v1.1

Ứng dụng web đơn giản để lưu trữ và quản lý ghi chú với cấu trúc thư mục.

## ✨ Tính năng

### 📁 Quản lý cơ bản
- **Quản lý thư mục**: Tạo, đổi tên, xóa thư mục
- **Thư mục con (NEW v1.2)**: Hỗ trợ cấu trúc thư mục nhiều tầng
- **Thu gọn/Mở rộng**: Click ▶/▼ để thu gọn cây thư mục
- **Quản lý ghi chú**: Tạo, chỉnh sửa, xóa ghi chú
- **Tự động lưu**: Ghi chú được lưu tự động sau 1 giây
- **Responsive**: Giao diện thân thiện trên mọi thiết bị

### 🎨 UX/UI Improvements (v1.1)
- 🌙 **Dark Mode**: Chế độ sáng/tối
- � **Toast Notifications**: Thông báo đẹp thay vì alert()
- ⌨️ **Keyboard Shortcuts**: Làm việc nhanh hơn
- ⏳ **Loading States**: Spinner khi xử lý
- 🎯 **Custom Dialogs**: Confirm/Prompt đẹp hơn

### 🔒 Security & Validation (v1.1)
- ✅ **Input Validation**: Kiểm tra độ dài, format
- 🛡️ **XSS Protection**: Sanitize HTML input
- 🚦 **Rate Limiting**: 100 requests/15 phút
- 🔐 **Error Handling**: Messages chi tiết, an toàn

## ⌨️ Keyboard Shortcuts

| Phím | Chức năng |
|------|-----------|
| `Ctrl/Cmd + S` | Lưu ghi chú hiện tại |
| `Ctrl/Cmd + N` | Tạo ghi chú mới |
| `Escape` | Đóng editor |
| `Delete` | Xóa ghi chú (khi focus vào list) |

## 🚀 Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Chạy ứng dụng:
```bash
npm start
```

3. Mở trình duyệt tại: `http://localhost:3000`

## 🛠️ Công nghệ sử dụng

- **Backend**: Node.js + Express
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Database**: JSON file
- **Validation**: express-validator
- **Security**: DOMPurify, express-rate-limit
- **Style**: CSS Custom Properties (Dark Mode support)

## 📂 Cấu trúc thư mục

```
note-app/
├── public/
│   ├── index.html      # Giao diện chính
│   ├── styles.css      # CSS styling + Toast UI
│   ├── app.js          # JavaScript logic + Shortcuts
│   └── toast.js        # Toast notification system
├── server.js           # Express server & API + Validation
├── data.json          # Database (tự động tạo)
├── package.json       # Dependencies
├── README.md          # Documentation
└── UPGRADE_LOG.md     # Changelog v1.1
```

## 🎯 API Endpoints

### Folders
- `GET /api/folders` - Lấy danh sách thư mục
- `POST /api/folders` - Tạo thư mục mới
- `PUT /api/folders/:id` - Đổi tên thư mục
- `DELETE /api/folders/:id` - Xóa thư mục

### Notes
- `GET /api/notes/:folderId` - Lấy ghi chú trong thư mục
- `POST /api/notes` - Tạo ghi chú mới
- `PUT /api/notes/:id` - Cập nhật ghi chú
- `DELETE /api/notes/:id` - Xóa ghi chú

## 💡 Sử dụng

1. **Tạo thư mục**: Click nút `+` ở sidebar (tạo thư mục gốc)
2. **Tạo thư mục con**: Click nút `➕` trên thư mục cha
3. **Thu gọn/Mở rộng**: Click `▶` hoặc `▼` để thu gọn cây thư mục
4. **Chọn thư mục**: Click vào tên thư mục
5. **Tạo ghi chú**: Click nút `+` hoặc `Ctrl+N`
6. **Chỉnh sửa**: Click vào ghi chú và bắt đầu viết
7. **Lưu**: Tự động lưu hoặc `Ctrl+S`
8. **Dark mode**: Click nút 🌙 góc dưới bên phải

### 🎯 Tips
- Sử dụng **keyboard shortcuts** để làm việc nhanh hơn
- **Dark mode** tự động lưu preferences
- Ghi chú **tự động lưu** sau 1 giây không thay đổi
- **Toast notifications** hiển thị trạng thái mọi hành động
- **Thư mục con** giúp tổ chức ghi chú theo cấu trúc rõ ràng
- Xóa thư mục cha sẽ **xóa tất cả thư mục con** và ghi chú bên trong

## 🔄 Changelog

### v1.2.0 (2026-01-06) - Nested Folders
- ✅ Hỗ trợ thư mục con (unlimited nesting levels)
- ✅ Thu gọn/Mở rộng cây thư mục
- ✅ Xóa cascade (xóa thư mục cha → xóa tất cả con)
- ✅ UI cây thư mục với indent động
- ✅ Nút thêm subfolder trên mỗi thư mục

### v1.1.0 (2026-01-06) - Quick Wins Package
- ✅ Toast notification system
- ✅ Keyboard shortcuts (Ctrl+S, Ctrl+N, Escape, Delete)
- ✅ Loading states & spinners
- ✅ Input validation & sanitization
- ✅ Rate limiting (100 req/15min)
- ✅ Better error handling
- ✅ Custom confirm/prompt dialogs

### v1.0.0 (2026-01-06) - Initial Release
- Basic folder & note management
- Dark mode
- Auto-save
- Responsive design

## 📝 License

MIT License - Tự do sử dụng cho mọi mục đích!