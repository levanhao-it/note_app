# 🚀 Quick Start - Note App v1.2

## Cài đặt nhanh

```powershell
# 1. Cài đặt dependencies
npm install

# 2. Chạy server
npm start

# 3. Mở trình duyệt
# Truy cập: http://localhost:3000
```

---

## 🌳 Hướng dẫn Thư mục Con (NEW!)

### Tạo cấu trúc thư mục:

```
Personal/
├── Journal/
│   ├── 2026/
│   │   └── January/
│   └── 2025/
└── Ideas/

Work/
├── Projects/
│   ├── Project A/
│   └── Project B/
└── Meetings/
```

### Các thao tác:

**1. Tạo thư mục gốc:**
- Click `+` ở header sidebar
- Nhập: "Personal"

**2. Tạo thư mục con:**
- Hover vào "Personal"
- Click `➕` (Add subfolder)
- Nhập: "Journal"

**3. Tạo thư mục cháu:**
- Hover vào "Journal"
- Click `➕`
- Nhập: "2026"

**4. Thu gọn/Mở rộng:**
- Click `▼` để thu gọn
- Click `▶` để mở rộng

**5. Xóa thư mục:**
- Click `🗑️` trên thư mục
- ⚠️ Cảnh báo: Xóa cả thư mục con!
- Confirm để xóa

---

## ⌨️ Keyboard Shortcuts

| Phím | Chức năng |
|------|-----------|
| `Ctrl/Cmd + S` | Lưu ghi chú |
| `Ctrl/Cmd + N` | Tạo ghi chú mới |
| `Escape` | Đóng editor |
| `Delete` | Xóa ghi chú (khi focus list) |

---

## 💡 Tips & Tricks

### Tổ chức hiệu quả:
1. **Dùng thư mục gốc cho categories lớn** (Personal, Work, Learning)
2. **Subfolder cho projects/topics** (Project A, Python, 2026)
3. **Tránh quá 3-4 cấp** để dễ navigation

### Best Practices:
- ✅ Thu gọn thư mục không dùng thường xuyên
- ✅ Đặt tên rõ ràng, ngắn gọn
- ✅ Nhóm notes liên quan trong cùng folder
- ✅ Backup `data.json` định kỳ

### Workflow Example:

```
Work/
├── Current Projects/     ← Expand (làm việc hàng ngày)
│   ├── Project Alpha/
│   └── Sprint Notes/
├── Archive/             ← Collapse (tham khảo thỉnh thoảng)
│   └── Old Projects/
└── Templates/           ← Collapse
    └── Meeting Notes/
```

---

## 🎨 UI Guide

### Folder Icons:
- `📁` : Thư mục thường
- `▶` : Có subfolder (đang thu gọn)
- `▼` : Có subfolder (đang mở)
- `➕` : Thêm subfolder
- `✏️` : Đổi tên
- `🗑️` : Xóa

### Colors:
- **Blue highlight**: Folder đang chọn
- **Hover blue**: Hover effect
- **Indent**: 20px mỗi cấp

---

## 🔧 Troubleshooting

### Không thấy nút ➕?
→ Hover vào folder, nút sẽ xuất hiện

### Không click được folder?
→ Đảm bảo không click vào nút ▶/▼/➕/✏️/🗑️

### Xóa nhầm folder?
→ ⚠️ Không có undo! Backup `data.json` trước

### Tree view bị lỗi?
→ Refresh trang (F5)

---

## 📁 File Structure

```
note-app/
├── data.json           ← Database (AUTO-GENERATED)
├── server.js           ← Backend API
├── package.json        ← Dependencies
├── public/
│   ├── index.html      ← Main UI
│   ├── app.js          ← Frontend logic
│   ├── toast.js        ← Notifications
│   └── styles.css      ← Styling
└── docs/
    ├── README.md       ← Main docs
    ├── NESTED_FOLDERS.md
    └── QUICK_START.md  ← This file
```

---

## 🆘 Support

### Cần thêm tính năng?
- Search notes
- Rich text editor
- Tags system
- Export/Import
- Authentication

### Report bugs:
- Check console (F12)
- Check `data.json` format
- Restart server

---

**Happy note-taking! 📝**

Version: 1.2.0 | Date: 2026-01-06