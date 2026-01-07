const API_URL = 'http://localhost:3000/api';

// State
let folders = [];
let notes = [];
let currentFolder = null;
let currentNote = null;
let autoSaveTimeout = null;
let isLoading = false;

// DOM Elements
const folderList = document.getElementById('folderList');
const notesList = document.getElementById('notesList');
const noteEditor = document.getElementById('noteEditor');
const emptyEditor = document.getElementById('emptyEditor');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const noteMeta = document.getElementById('noteMeta');
const folderTitle = document.getElementById('folderTitle');
const addFolderBtn = document.getElementById('addFolderBtn');
const addNoteBtn = document.getElementById('addNoteBtn');
const deleteNoteBtn = document.getElementById('deleteNoteBtn');
const darkModeToggle = document.getElementById('darkModeToggle');

// Initialize
async function init() {
    showLoading(folderList);
    await loadFolders();
    setupEventListeners();
    setupKeyboardShortcuts();
    loadDarkMode();
    hideLoading(folderList);
}

// Loading states
function showLoading(element) {
    isLoading = true;
    element.classList.add('loading');
}

function hideLoading(element) {
    isLoading = false;
    element.classList.remove('loading');
}

// Load folders
async function loadFolders() {
    try {
        const response = await fetch(`${API_URL}/folders`);
        if (!response.ok) throw new Error('Failed to load folders');
        folders = await response.json();
        renderFolders();
    } catch (error) {
        console.error('Error loading folders:', error);
        toast.error('Không thể tải danh sách thư mục!');
    }
}

// Render folders
function renderFolders() {
    // Build tree structure
    const buildTree = (parentId = null, level = 0) => {
        const children = folders.filter(f => f.parentId === parentId);
        let html = '';
        
        for (const folder of children) {
            const hasChildren = folders.some(f => f.parentId === folder.id);
            const isActive = currentFolder?.id === folder.id;
            const isCollapsed = folder.collapsed;
            const indent = level * 20;
            
            html += `
                <div class="folder-item ${isActive ? 'active' : ''}" 
                     data-id="${folder.id}"
                     style="padding-left: ${indent + 15}px;">
                    ${hasChildren ? `
                        <button class="folder-toggle" onclick="toggleFolder('${folder.id}', event)" title="${isCollapsed ? 'Mở rộng' : 'Thu gọn'}">
                            ${isCollapsed ? '▶' : '▼'}
                        </button>
                    ` : '<span class="folder-spacer"></span>'}
                    <span class="folder-item-name">${folder.name}</span>
                    <div class="folder-actions">
                        <button class="small-btn" onclick="addSubfolder('${folder.id}', event)" title="Thêm thư mục con">➕</button>
                        <button class="small-btn" onclick="editFolder('${folder.id}')" title="Đổi tên">✏️</button>
                        <button class="small-btn" onclick="deleteFolder('${folder.id}')" title="Xóa">🗑️</button>
                    </div>
                </div>
            `;
            
            // Recursively render children if not collapsed
            if (hasChildren && !isCollapsed) {
                html += buildTree(folder.id, level + 1);
            }
        }
        
        return html;
    };
    
    folderList.innerHTML = buildTree();

    // Add click listeners
    document.querySelectorAll('.folder-item').forEach(item => {
        item.addEventListener('click', (e) => {
            if (!e.target.classList.contains('small-btn') && 
                !e.target.classList.contains('folder-toggle')) {
                selectFolder(item.dataset.id);
            }
        });
    });
}

// Select folder
async function selectFolder(folderId) {
    currentFolder = folders.find(f => f.id === folderId);
    if (!currentFolder) return;

    folderTitle.textContent = currentFolder.name;
    addNoteBtn.disabled = false;
    
    await loadNotes(folderId);
    renderFolders();
}

// Load notes
async function loadNotes(folderId) {
    try {
        showLoading(notesList);
        const response = await fetch(`${API_URL}/notes/${folderId}`);
        if (!response.ok) throw new Error('Failed to load notes');
        notes = await response.json();
        renderNotes();
        hideLoading(notesList);
    } catch (error) {
        console.error('Error loading notes:', error);
        toast.error('Không thể tải danh sách ghi chú!');
        hideLoading(notesList);
    }
}

// Render notes
function renderNotes() {
    if (notes.length === 0) {
        notesList.innerHTML = '<p class="empty-message">Chưa có ghi chú nào. Tạo mới ngay!</p>';
        return;
    }

    notesList.innerHTML = notes.map(note => {
        const preview = note.content.substring(0, 80).replace(/\n/g, ' ');
        const date = new Date(note.updatedAt).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
            <div class="note-item ${currentNote?.id === note.id ? 'active' : ''}" 
                 data-id="${note.id}">
                <div class="note-item-title">${note.title}</div>
                <div class="note-item-preview">${preview}...</div>
                <div class="note-item-date">${date}</div>
            </div>
        `;
    }).join('');

    // Add click listeners
    document.querySelectorAll('.note-item').forEach(item => {
        item.addEventListener('click', () => {
            selectNote(item.dataset.id);
        });
    });
}

// Select note
function selectNote(noteId) {
    currentNote = notes.find(n => n.id === noteId);
    if (!currentNote) return;

    noteTitle.value = currentNote.title;
    noteContent.value = currentNote.content;
    
    const date = new Date(currentNote.updatedAt).toLocaleString('vi-VN');
    noteMeta.textContent = `Cập nhật: ${date}`;
    
    noteEditor.classList.remove('hidden');
    emptyEditor.style.display = 'none';
    
    renderNotes();
}

// Add folder
addFolderBtn.addEventListener('click', async () => {
    showPrompt('Tên thư mục mới:', '', async (name) => {
        if (!name) return;
        
        try {
            addFolderBtn.disabled = true;
            const response = await fetch(`${API_URL}/folders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, parentId: null })
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to create folder');
            }
            
            const newFolder = await response.json();
            folders.push(newFolder);
            renderFolders();
            toast.success('Tạo thư mục thành công!');
        } catch (error) {
            console.error('Error creating folder:', error);
            toast.error(error.message || 'Không thể tạo thư mục!');
        } finally {
            addFolderBtn.disabled = false;
        }
    });
});

// Add subfolder
async function addSubfolder(parentId, event) {
    event?.stopPropagation();
    
    showPrompt('Tên thư mục con:', '', async (name) => {
        if (!name) return;
        
        try {
            const response = await fetch(`${API_URL}/folders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, parentId })
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to create subfolder');
            }
            
            const newFolder = await response.json();
            folders.push(newFolder);
            
            // Auto expand parent
            const parent = folders.find(f => f.id === parentId);
            if (parent && parent.collapsed) {
                await toggleFolder(parentId);
            } else {
                renderFolders();
            }
            
            toast.success('Tạo thư mục con thành công!');
        } catch (error) {
            console.error('Error creating subfolder:', error);
            toast.error(error.message || 'Không thể tạo thư mục con!');
        }
    });
}

// Toggle folder collapse/expand
async function toggleFolder(folderId, event) {
    event?.stopPropagation();
    
    try {
        const response = await fetch(`${API_URL}/folders/${folderId}/toggle`, {
            method: 'PATCH'
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to toggle folder');
        }
        
        const updatedFolder = await response.json();
        const index = folders.findIndex(f => f.id === folderId);
        folders[index] = updatedFolder;
        
        renderFolders();
    } catch (error) {
        console.error('Error toggling folder:', error);
        toast.error('Không thể chuyển đổi trạng thái thư mục!');
    }
}

// Edit folder
async function editFolder(folderId) {
    const folder = folders.find(f => f.id === folderId);
    if (!folder) return;

    showPrompt('Đổi tên thư mục:', folder.name, async (newName) => {
        if (!newName || newName === folder.name) return;

        try {
            const response = await fetch(`${API_URL}/folders/${folderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName })
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to update folder');
            }
            
            const updatedFolder = await response.json();
            const index = folders.findIndex(f => f.id === folderId);
            folders[index] = updatedFolder;
            
            if (currentFolder?.id === folderId) {
                currentFolder = updatedFolder;
                folderTitle.textContent = updatedFolder.name;
            }
            
            renderFolders();
            toast.success('Đổi tên thư mục thành công!');
        } catch (error) {
            console.error('Error updating folder:', error);
            toast.error(error.message || 'Không thể đổi tên thư mục!');
        }
    });
}

// Delete folder
async function deleteFolder(folderId) {
    const folder = folders.find(f => f.id === folderId);
    const hasChildren = folders.some(f => f.parentId === folderId);
    const message = hasChildren 
        ? 'Xóa thư mục này? Tất cả thư mục con và ghi chú bên trong sẽ bị xóa!' 
        : 'Xóa thư mục này? Tất cả ghi chú bên trong sẽ bị xóa!';
    
    showConfirm(message, async () => {
        try {
            const response = await fetch(`${API_URL}/folders/${folderId}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to delete folder');
            }
            
            // Remove folder and its descendants from local state
            const getDescendantIds = (id) => {
                const descendants = [];
                const children = folders.filter(f => f.parentId === id);
                for (const child of children) {
                    descendants.push(child.id);
                    descendants.push(...getDescendantIds(child.id));
                }
                return descendants;
            };
            
            const foldersToRemove = [folderId, ...getDescendantIds(folderId)];
            folders = folders.filter(f => !foldersToRemove.includes(f.id));
            
            if (currentFolder && foldersToRemove.includes(currentFolder.id)) {
                currentFolder = null;
                currentNote = null;
                notes = [];
                folderTitle.textContent = 'Chọn thư mục';
                addNoteBtn.disabled = true;
                noteEditor.classList.add('hidden');
                emptyEditor.style.display = 'flex';
                notesList.innerHTML = '<p class="empty-message">Chọn một thư mục để xem ghi chú</p>';
            }
            
            renderFolders();
            toast.success('Xóa thư mục thành công!');
        } catch (error) {
            console.error('Error deleting folder:', error);
            toast.error(error.message || 'Không thể xóa thư mục!');
        }
    });
}

// Add note
addNoteBtn.addEventListener('click', async () => {
    if (!currentFolder) return;

    try {
        addNoteBtn.disabled = true;
        const response = await fetch(`${API_URL}/notes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                folderId: currentFolder.id,
                title: 'Ghi chú mới',
                content: ''
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create note');
        }
        
        const newNote = await response.json();
        notes.unshift(newNote);
        renderNotes();
        selectNote(newNote.id);
        toast.success('Tạo ghi chú thành công!');
        
        // Focus vào title input
        setTimeout(() => noteTitle.focus(), 100);
    } catch (error) {
        console.error('Error creating note:', error);
        toast.error(error.message || 'Không thể tạo ghi chú!');
    } finally {
        addNoteBtn.disabled = false;
    }
});

// Auto-save note
function setupAutoSave() {
    noteTitle.addEventListener('input', () => scheduleAutoSave());
    noteContent.addEventListener('input', () => scheduleAutoSave());
}

function scheduleAutoSave() {
    if (!currentNote) return;
    
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(() => saveNote(), 1000);
}

async function saveNote() {
    if (!currentNote) return;

    try {
        const response = await fetch(`${API_URL}/notes/${currentNote.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: noteTitle.value || 'Untitled Note',
                content: noteContent.value
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to save note');
        }
        
        const updatedNote = await response.json();
        const index = notes.findIndex(n => n.id === currentNote.id);
        notes[index] = updatedNote;
        currentNote = updatedNote;
        
        const date = new Date(updatedNote.updatedAt).toLocaleString('vi-VN');
        noteMeta.textContent = `Cập nhật: ${date}`;
        
        renderNotes();
        
        // Hiển thị thông báo lưu thành công (không làm phiền)
        console.log('Note saved successfully');
    } catch (error) {
        console.error('Error saving note:', error);
        toast.error(error.message || 'Không thể lưu ghi chú!');
    }
}

// Delete note
deleteNoteBtn.addEventListener('click', async () => {
    if (!currentNote) return;
    
    showConfirm('Xóa ghi chú này?', async () => {
        try {
            deleteNoteBtn.disabled = true;
            const response = await fetch(`${API_URL}/notes/${currentNote.id}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to delete note');
            }
            
            notes = notes.filter(n => n.id !== currentNote.id);
            currentNote = null;
            
            noteEditor.classList.add('hidden');
            emptyEditor.style.display = 'flex';
            
            renderNotes();
            toast.success('Xóa ghi chú thành công!');
        } catch (error) {
            console.error('Error deleting note:', error);
            toast.error(error.message || 'Không thể xóa ghi chú!');
        } finally {
            deleteNoteBtn.disabled = false;
        }
    });
});

// Dark mode
function loadDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }
}

darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    darkModeToggle.textContent = isDark ? '☀️' : '🌙';
});

// Setup event listeners
function setupEventListeners() {
    setupAutoSave();
}

// Keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + S: Save note
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            if (currentNote) {
                saveNote();
                toast.info('Đã lưu ghi chú!', 1500);
            }
        }
        
        // Ctrl/Cmd + N: New note
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            if (currentFolder && !addNoteBtn.disabled) {
                addNoteBtn.click();
            }
        }
        
        // Escape: Clear selection / close editor
        if (e.key === 'Escape') {
            if (currentNote) {
                currentNote = null;
                noteEditor.classList.add('hidden');
                emptyEditor.style.display = 'flex';
                renderNotes();
            }
        }
        
        // Delete: Delete current note (when focused on note list)
        if (e.key === 'Delete' && currentNote && document.activeElement.closest('.notes-list')) {
            e.preventDefault();
            deleteNoteBtn.click();
        }
    });
}

// Initialize app
init();