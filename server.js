const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const { body, param, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));
app.use('/api/', limiter);

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  next();
};

// Sanitize HTML
const sanitizeHTML = (text) => {
  return DOMPurify.sanitize(text, { 
    ALLOWED_TAGS: [], 
    ALLOWED_ATTR: [] 
  });
};

// Initialize data file if it doesn't exist
async function initDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initialData = {
      folders: [
        { id: '1', name: 'Personal', parentId: null, collapsed: false, createdAt: new Date().toISOString() },
        { id: '2', name: 'Work', parentId: null, collapsed: false, createdAt: new Date().toISOString() },
        { id: '3', name: 'Projects', parentId: '2', collapsed: false, createdAt: new Date().toISOString() }
      ],
      notes: [
        {
          id: '1',
          folderId: '1',
          title: 'Welcome Note',
          content: 'This is your first note! Start editing...',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Read data
async function readData() {
  const data = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

// Write data
async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// API Routes

// Get all folders
app.get('/api/folders', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.folders);
  } catch (error) {
    console.error('Error reading folders:', error);
    res.status(500).json({ error: 'Failed to read folders' });
  }
});

// Toggle folder collapsed state
app.patch('/api/folders/:id/toggle', [
  param('id').notEmpty().withMessage('Folder ID is required'),
  validateRequest
], async (req, res) => {
  try {
    const { id } = req.params;
    const data = await readData();
    
    const folderIndex = data.folders.findIndex(f => f.id === id);
    if (folderIndex === -1) {
      return res.status(404).json({ error: 'Folder not found' });
    }
    
    data.folders[folderIndex].collapsed = !data.folders[folderIndex].collapsed;
    await writeData(data);
    res.json(data.folders[folderIndex]);
  } catch (error) {
    console.error('Error toggling folder:', error);
    res.status(500).json({ error: 'Failed to toggle folder' });
  }
});

// Create folder
app.post('/api/folders', [
  body('name')
    .trim()
    .notEmpty().withMessage('Folder name is required')
    .isLength({ min: 1, max: 100 }).withMessage('Folder name must be between 1 and 100 characters'),
  body('parentId')
    .optional()
    .trim(),
  validateRequest
], async (req, res) => {
  try {
    const { name, parentId } = req.body;
    const sanitizedName = sanitizeHTML(name);
    
    if (!sanitizedName) {
      return res.status(400).json({ error: 'Invalid folder name' });
    }
    
    const data = await readData();
    
    // Validate parent folder exists if parentId is provided
    if (parentId && !data.folders.some(f => f.id === parentId)) {
      return res.status(404).json({ error: 'Parent folder not found' });
    }
    
    const newFolder = {
      id: Date.now().toString(),
      name: sanitizedName,
      parentId: parentId || null,
      collapsed: false,
      createdAt: new Date().toISOString()
    };
    
    data.folders.push(newFolder);
    await writeData(data);
    res.status(201).json(newFolder);
  } catch (error) {
    console.error('Error creating folder:', error);
    res.status(500).json({ error: 'Failed to create folder' });
  }
});

// Update folder
app.put('/api/folders/:id', [
  param('id').notEmpty().withMessage('Folder ID is required'),
  body('name')
    .trim()
    .notEmpty().withMessage('Folder name is required')
    .isLength({ min: 1, max: 100 }).withMessage('Folder name must be between 1 and 100 characters'),
  validateRequest
], async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const sanitizedName = sanitizeHTML(name);
    
    if (!sanitizedName) {
      return res.status(400).json({ error: 'Invalid folder name' });
    }
    
    const data = await readData();
    
    const folderIndex = data.folders.findIndex(f => f.id === id);
    if (folderIndex === -1) {
      return res.status(404).json({ error: 'Folder not found' });
    }
    
    data.folders[folderIndex].name = sanitizedName;
    await writeData(data);
    res.json(data.folders[folderIndex]);
  } catch (error) {
    console.error('Error updating folder:', error);
    res.status(500).json({ error: 'Failed to update folder' });
  }
});

// Delete folder
app.delete('/api/folders/:id', [
  param('id').notEmpty().withMessage('Folder ID is required'),
  validateRequest
], async (req, res) => {
  try {
    const { id } = req.params;
    const data = await readData();
    
    const folderExists = data.folders.some(f => f.id === id);
    if (!folderExists) {
      return res.status(404).json({ error: 'Folder not found' });
    }
    
    // Helper function to get all descendant folder IDs
    const getDescendantIds = (folderId) => {
      const descendants = [];
      const children = data.folders.filter(f => f.parentId === folderId);
      
      for (const child of children) {
        descendants.push(child.id);
        descendants.push(...getDescendantIds(child.id));
      }
      
      return descendants;
    };
    
    // Get all folders to delete (current + all descendants)
    const foldersToDelete = [id, ...getDescendantIds(id)];
    
    // Delete folders and their notes
    data.folders = data.folders.filter(f => !foldersToDelete.includes(f.id));
    data.notes = data.notes.filter(n => !foldersToDelete.includes(n.folderId));
    
    await writeData(data);
    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    console.error('Error deleting folder:', error);
    res.status(500).json({ error: 'Failed to delete folder' });
  }
});

// Get notes by folder
app.get('/api/notes/:folderId', async (req, res) => {
  try {
    const { folderId } = req.params;
    const data = await readData();
    const notes = data.notes.filter(n => n.folderId === folderId);
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read notes' });
  }
});

// Create note
app.post('/api/notes', [
  body('folderId').notEmpty().withMessage('Folder ID is required'),
  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Title must not exceed 200 characters'),
  body('content')
    .optional()
    .isLength({ max: 1000000 }).withMessage('Content is too large'),
  validateRequest
], async (req, res) => {
  try {
    const { folderId, title, content } = req.body;
    const data = await readData();
    
    // Check if folder exists
    const folderExists = data.folders.some(f => f.id === folderId);
    if (!folderExists) {
      return res.status(404).json({ error: 'Folder not found' });
    }
    
    const sanitizedTitle = title ? sanitizeHTML(title) : 'Untitled Note';
    const sanitizedContent = content ? sanitizeHTML(content) : '';
    
    const newNote = {
      id: Date.now().toString(),
      folderId,
      title: sanitizedTitle,
      content: sanitizedContent,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    data.notes.push(newNote);
    await writeData(data);
    res.status(201).json(newNote);
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// Update note
app.put('/api/notes/:id', [
  param('id').notEmpty().withMessage('Note ID is required'),
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
  body('content')
    .optional()
    .isLength({ max: 1000000 }).withMessage('Content is too large'),
  validateRequest
], async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    
    const sanitizedTitle = sanitizeHTML(title);
    const sanitizedContent = content ? sanitizeHTML(content) : '';
    
    if (!sanitizedTitle) {
      return res.status(400).json({ error: 'Invalid title' });
    }
    
    const data = await readData();
    
    const noteIndex = data.notes.findIndex(n => n.id === id);
    if (noteIndex === -1) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    data.notes[noteIndex] = {
      ...data.notes[noteIndex],
      title: sanitizedTitle,
      content: sanitizedContent,
      updatedAt: new Date().toISOString()
    };
    
    await writeData(data);
    res.json(data.notes[noteIndex]);
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// Delete note
app.delete('/api/notes/:id', [
  param('id').notEmpty().withMessage('Note ID is required'),
  validateRequest
], async (req, res) => {
  try {
    const { id } = req.params;
    const data = await readData();
    
    const noteExists = data.notes.some(n => n.id === id);
    if (!noteExists) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    data.notes = data.notes.filter(n => n.id !== id);
    
    await writeData(data);
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

// Start server
initDataFile().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Note app running on http://localhost:${PORT}`);
  });
});