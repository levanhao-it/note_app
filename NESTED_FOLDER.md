# 📝 Note App v1.2 - Nested Folders Feature

## 🌳 Tính năng Thư mục Con

### ✨ Tổng quan
Version 1.2 thêm hỗ trợ **cấu trúc thư mục nhiều tầng** (nested folders/subfolders), cho phép bạn tổ chức ghi chú theo cấu trúc cây phân cấp.

### 🎯 Tính năng chính

#### 1. Thư mục con không giới hạn
- Tạo thư mục con trong bất kỳ thư mục nào
- Hỗ trợ nhiều cấp độ (unlimited nesting)
- Mỗi thư mục có thể chứa cả thư mục con và ghi chú

#### 2. Thu gọn/Mở rộng
- Click `▶` để thu gọn thư mục (ẩn các thư mục con)
- Click `▼` để mở rộng thư mục (hiện các thư mục con)
- Trạng thái thu gọn được lưu tự động

#### 3. Xóa Cascade
- Xóa thư mục cha sẽ tự động xóa:
  - Tất cả thư mục con (ở mọi cấp)
  - Tất cả ghi chú trong thư mục cha và con
- Cảnh báo rõ ràng trước khi xóa

#### 4. UI Tree View
- Indent tự động theo cấp độ (20px mỗi cấp)
- Icons ▶/▼ cho thư mục có con
- Nút ➕ để thêm subfolder
- Highlight thư mục đang chọn

---

## 🚀 Cách sử dụng

### Tạo thư mục gốc
1. Click nút `+` ở header sidebar
2. Nhập tên thư mục
3. Thư mục mới xuất hiện ở cấp độ gốc

### Tạo thư mục con
1. Hover vào thư mục cha
2. Click nút `➕` (Add Subfolder)
3. Nhập tên thư mục con
4. Thư mục con xuất hiện bên dưới cha với indent

### Thu gọn/Mở rộng
- Click icon `▶` hoặc `▼` để toggle
- Chỉ thư mục có con mới hiển thị icon
- Trạng thái được lưu trong database

### Xóa thư mục
- Click `🗑️` trên thư mục cần xóa
- Nếu có thư mục con: Cảnh báo về xóa cascade
- Xác nhận để xóa hoàn toàn

---

## 🛠️ Thay đổi Technical

### Database Schema
```javascript
{
  id: string,
  name: string,
  parentId: string | null,  // NEW: null = root folder
  collapsed: boolean,        // NEW: UI state
  createdAt: string
}
```

### API Changes

#### POST /api/folders
- Thêm field `parentId` (optional)
- Validate parent folder tồn tại

#### PATCH /api/folders/:id/toggle
- NEW endpoint để toggle collapsed state

#### DELETE /api/folders/:id
- Cải thiện: Xóa cascade tất cả descendants
- Trả về số lượng folders/notes đã xóa

### Frontend Changes

#### renderFolders()
- Sử dụng đệ quy để build tree
- Dynamic indent dựa trên level
- Hiển thị/ẩn children dựa trên collapsed state

#### addSubfolder(parentId)
- NEW function để tạo subfolder
- Auto-expand parent sau khi tạo

#### toggleFolder(folderId)
- NEW function để toggle collapse state
- Update UI real-time

---

## 📊 Data Structure Example

```json
{
  "folders": [
    {
      "id": "1",
      "name": "Personal",
      "parentId": null,
      "collapsed": false
    },
    {
      "id": "2",
      "name": "Work",
      "parentId": null,
      "collapsed": false
    },
    {
      "id": "3",
      "name": "Projects",
      "parentId": "2",
      "collapsed": false
    },
    {
      "id": "4",
      "name": "Project A",
      "parentId": "3",
      "collapsed": true
    }
  ],
  "notes": [...]
}
```

### Tree View:
```
📁 Personal
📁 Work
  ▼ Projects
    ▶ Project A (collapsed, children hidden)
```

---

## 🎨 UI Components

### Folder Item Structure
```html
<div class="folder-item" style="padding-left: 20px;">
  <button class="folder-toggle">▼</button>
  <span class="folder-item-name">Folder Name</span>
  <div class="folder-actions">
    <button>➕</button> <!-- Add subfolder -->
    <button>✏️</button> <!-- Edit -->
    <button>🗑️</button> <!-- Delete -->
  </div>
</div>
```

### CSS Classes
- `.folder-toggle`: Icon button ▶/▼
- `.folder-spacer`: Placeholder khi không có children
- `.folder-item[style]`: Dynamic padding-left cho indent

---

## ⚠️ Lưu ý quan trọng

1. **Xóa Cascade**: Xóa thư mục cha = xóa tất cả con (không thể undo)
2. **Performance**: Với >1000 folders, có thể chậm. Cân nhắc pagination
3. **Depth Limit**: Hiện tại không giới hạn, nhưng UX tốt nhất ở 3-4 cấp
4. **Data Migration**: Folders cũ sẽ có `parentId: null`, `collapsed: false`

---

## 🔮 Future Enhancements

- [ ] Drag & drop để di chuyển folders
- [ ] Breadcrumb navigation
- [ ] Move note giữa các folders
- [ ] Copy/Cut/Paste folders
- [ ] Folder icons/colors
- [ ] Search trong cây thư mục

---

**Version**: 1.2.0  
**Release Date**: 2026-01-06  
**Status**: ✅ Stable & Production Ready