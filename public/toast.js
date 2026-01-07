// Toast Notification System
class Toast {
    constructor() {
        this.container = this.createContainer();
    }

    createContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = this.getIcon(type);
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        this.container.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Auto remove
        if (duration > 0) {
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 300);
            }, duration);
        }
        
        return toast;
    }

    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    }

    success(message, duration) {
        return this.show(message, 'success', duration);
    }

    error(message, duration) {
        return this.show(message, 'error', duration);
    }

    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }

    info(message, duration) {
        return this.show(message, 'info', duration);
    }
}

// Custom confirm dialog
function showConfirm(message, onConfirm, onCancel) {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    
    const dialog = document.createElement('div');
    dialog.className = 'confirm-dialog';
    dialog.innerHTML = `
        <div class="confirm-content">
            <div class="confirm-icon">⚠️</div>
            <div class="confirm-message">${message}</div>
            <div class="confirm-actions">
                <button class="confirm-btn confirm-cancel">Hủy</button>
                <button class="confirm-btn confirm-ok">Xác nhận</button>
            </div>
        </div>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    
    // Trigger animation
    setTimeout(() => {
        overlay.classList.add('show');
        dialog.classList.add('show');
    }, 10);
    
    const remove = () => {
        overlay.classList.remove('show');
        dialog.classList.remove('show');
        setTimeout(() => overlay.remove(), 300);
    };
    
    dialog.querySelector('.confirm-cancel').onclick = () => {
        remove();
        if (onCancel) onCancel();
    };
    
    dialog.querySelector('.confirm-ok').onclick = () => {
        remove();
        if (onConfirm) onConfirm();
    };
    
    overlay.onclick = (e) => {
        if (e.target === overlay) {
            remove();
            if (onCancel) onCancel();
        }
    };
}

// Custom prompt dialog
function showPrompt(message, defaultValue = '', onConfirm, onCancel) {
    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';
    
    const dialog = document.createElement('div');
    dialog.className = 'confirm-dialog';
    dialog.innerHTML = `
        <div class="confirm-content">
            <div class="confirm-message">${message}</div>
            <input type="text" class="prompt-input" value="${defaultValue}" placeholder="Nhập tên...">
            <div class="confirm-actions">
                <button class="confirm-btn confirm-cancel">Hủy</button>
                <button class="confirm-btn confirm-ok">OK</button>
            </div>
        </div>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    
    const input = dialog.querySelector('.prompt-input');
    
    // Trigger animation
    setTimeout(() => {
        overlay.classList.add('show');
        dialog.classList.add('show');
        input.focus();
        input.select();
    }, 10);
    
    const remove = () => {
        overlay.classList.remove('show');
        dialog.classList.remove('show');
        setTimeout(() => overlay.remove(), 300);
    };
    
    const handleConfirm = () => {
        const value = input.value.trim();
        if (value) {
            remove();
            if (onConfirm) onConfirm(value);
        } else {
            input.classList.add('error');
            setTimeout(() => input.classList.remove('error'), 300);
        }
    };
    
    dialog.querySelector('.confirm-cancel').onclick = () => {
        remove();
        if (onCancel) onCancel();
    };
    
    dialog.querySelector('.confirm-ok').onclick = handleConfirm;
    
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleConfirm();
        }
    });
    
    overlay.onclick = (e) => {
        if (e.target === overlay) {
            remove();
            if (onCancel) onCancel();
        }
    };
}

// Initialize global toast instance
const toast = new Toast();