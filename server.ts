import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware for parsing JSON with large limits (for image data URLs if needed)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Directories
const DATA_DIR = path.join(process.cwd(), 'data');
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');
const STORIES_FILE = path.join(DATA_DIR, 'stories.json');
const DRAFTS_FILE = path.join(DATA_DIR, 'drafts.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Data Stores
interface StoryRecord {
  id: string;
  ownerToken: string;
  updatedAt: string;
  data: any;
}

interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  token: string;
}

let storiesStore: Record<string, StoryRecord> = {};
let draftsStore: Record<string, any> = {};
let usersStore: Record<string, UserRecord> = {}; // keyed by email/username

if (fs.existsSync(STORIES_FILE)) {
  try {
    storiesStore = JSON.parse(fs.readFileSync(STORIES_FILE, 'utf-8'));
  } catch (err) {
    console.error('Error reading stories.json:', err);
  }
}

if (fs.existsSync(DRAFTS_FILE)) {
  try {
    draftsStore = JSON.parse(fs.readFileSync(DRAFTS_FILE, 'utf-8'));
  } catch (err) {
    console.error('Error reading drafts.json:', err);
  }
}

if (fs.existsSync(USERS_FILE)) {
  try {
    usersStore = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
  } catch (err) {
    console.error('Error reading users.json:', err);
  }
}

function saveStoriesToFile() {
  try {
    fs.writeFileSync(STORIES_FILE, JSON.stringify(storiesStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving stories to file:', err);
  }
}

function saveDraftsToFile() {
  try {
    fs.writeFileSync(DRAFTS_FILE, JSON.stringify(draftsStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving drafts to file:', err);
  }
}

function saveUsersToFile() {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(usersStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving users to file:', err);
  }
}

// Simple Hashing helper for demo & auth
import crypto from 'crypto';
function hashPassword(pwd: string): string {
  return crypto.createHash('sha256').update(pwd + '_gf_day_salt').digest('hex');
}

// API Routes

// Serve uploads directory
app.use('/uploads', express.static(UPLOADS_DIR));

// Auth Routes
app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email/Username and Password are required' });
    }

    const normalized = email.trim().toLowerCase();
    if (usersStore[normalized]) {
      return res.status(400).json({ success: false, error: 'Account already exists. Please login instead.' });
    }

    const token = 'usr_' + crypto.randomBytes(16).toString('hex');
    const newUser: UserRecord = {
      id: 'u_' + Date.now(),
      email: normalized,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
      token
    };

    usersStore[normalized] = newUser;
    saveUsersToFile();

    return res.json({
      success: true,
      user: { id: newUser.id, email: newUser.email },
      token
    });
  } catch (err: any) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email/Username and Password are required' });
    }

    const normalized = email.trim().toLowerCase();
    const user = usersStore[normalized];

    // If no users exist in the system yet, auto-register the first user as Owner
    if (!user) {
      if (Object.keys(usersStore).length === 0) {
        const token = 'usr_' + crypto.randomBytes(16).toString('hex');
        const newUser: UserRecord = {
          id: 'u_' + Date.now(),
          email: normalized,
          passwordHash: hashPassword(password),
          createdAt: new Date().toISOString(),
          token
        };
        usersStore[normalized] = newUser;
        saveUsersToFile();

        return res.json({
          success: true,
          user: { id: newUser.id, email: newUser.email },
          token,
          message: 'First time Owner Account created successfully!'
        });
      }
      return res.status(401).json({ success: false, error: 'Invalid email/username or password' });
    }

    if (user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ success: false, error: 'Invalid email/username or password' });
    }

    // Refresh token
    user.token = 'usr_' + crypto.randomBytes(16).toString('hex');
    saveUsersToFile();

    return res.json({
      success: true,
      user: { id: user.id, email: user.email },
      token: user.token
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, error: 'Login failed' });
  }
});

app.get('/api/auth/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const token = authHeader.replace('Bearer ', '');
    const user = Object.values(usersStore).find((u) => u.token === token);

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid session' });
    }

    return res.json({
      success: true,
      user: { id: user.id, email: user.email }
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: 'Auth check failed' });
  }
});

// Save or load draft
app.post('/api/drafts', (req, res) => {
  try {
    const { storyId, data } = req.body;
    const key = storyId || 'owner_default';
    draftsStore[key] = {
      updatedAt: new Date().toISOString(),
      data
    };
    saveDraftsToFile();
    return res.json({ success: true, updatedAt: draftsStore[key].updatedAt });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: 'Failed to save draft' });
  }
});

app.get('/api/drafts/:id?', (req, res) => {
  try {
    const key = req.params.id || 'owner_default';
    const draft = draftsStore[key];
    if (!draft) {
      return res.json({ success: false, error: 'No draft found' });
    }
    return res.json({ success: true, data: draft.data, updatedAt: draft.updatedAt });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: 'Failed to load draft' });
  }
});

// Create or update a story
app.post('/api/stories', (req, res) => {
  try {
    const { id, ownerToken, data } = req.body;

    if (!data) {
      return res.status(400).json({ success: false, error: 'Data payload is required' });
    }

    let storyId = id;
    let token = ownerToken;

    // Create new ID if none provided
    if (!storyId || !storiesStore[storyId]) {
      storyId = 'gf_' + Math.random().toString(36).substring(2, 10);
      token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    } else {
      // If updating, verify ownerToken if available
      const existing = storiesStore[storyId];
      if (existing.ownerToken && ownerToken && existing.ownerToken !== ownerToken) {
        return res.status(403).json({ success: false, error: 'Unauthorized to update this story' });
      }
      token = existing.ownerToken || token;
    }

    const record: StoryRecord = {
      id: storyId,
      ownerToken: token,
      updatedAt: new Date().toISOString(),
      data
    };

    storiesStore[storyId] = record;
    saveStoriesToFile();

    const host = req.get('host');
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const shareUrl = `${protocol}://${host}/?storyId=${storyId}`;

    return res.json({
      success: true,
      storyId,
      ownerToken: token,
      shareUrl,
      updatedAt: record.updatedAt
    });
  } catch (err: any) {
    console.error('Error saving story:', err);
    return res.status(500).json({ success: false, error: err.message || 'Internal server error' });
  }
});

// Get story by ID
app.get('/api/stories/:id', (req, res) => {
  try {
    const storyId = req.params.id;
    const record = storiesStore[storyId];

    if (!record) {
      return res.status(404).json({ success: false, error: 'Story not found' });
    }

    return res.json({
      success: true,
      storyId: record.id,
      updatedAt: record.updatedAt,
      data: record.data
    });
  } catch (err: any) {
    console.error('Error fetching story:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Handle custom image/audio/video file upload with robust mime extension mapping
app.post('/api/upload', (req, res) => {
  try {
    const { filename, base64Data } = req.body;
    if (!base64Data || typeof base64Data !== 'string') {
      return res.status(400).json({ success: false, error: 'base64Data is required' });
    }

    // Extract base64 content
    const matches = base64Data.match(/^data:([A-Za-z0-9.+/-]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ success: false, error: 'Invalid base64 string' });
    }

    const mime = matches[1].toLowerCase();
    let ext = '';

    if (mime.includes('jpeg') || mime.includes('jpg')) ext = 'jpg';
    else if (mime.includes('png')) ext = 'png';
    else if (mime.includes('webp')) ext = 'webp';
    else if (mime.includes('gif')) ext = 'gif';
    else if (mime.includes('mpeg') || mime.includes('mp3')) ext = 'mp3';
    else if (mime.includes('wav')) ext = 'wav';
    else if (mime.includes('ogg')) ext = 'ogg';
    else if (mime.includes('m4a') || mime.includes('mp4') && mime.startsWith('audio/')) ext = 'm4a';
    else if (mime === 'video/mp4') ext = 'mp4';
    else if (mime === 'video/webm') ext = 'webm';
    else if (mime === 'video/quicktime') ext = 'mov';

    if (!ext) {
      return res.status(400).json({ success: false, error: 'Unsupported media file type' });
    }

    const buffer = Buffer.from(matches[2], 'base64');
    if (buffer.length > 40 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'File exceeds 40 MB upload limit' });
    }

    const cleanPrefix = (String(filename || `upload_${Date.now()}`))
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 48) || 'media';
    const cleanFilename = `${cleanPrefix}_${Date.now()}.${ext}`;
    const resolvedUploadsDir = path.resolve(UPLOADS_DIR);
    const filePath = path.resolve(resolvedUploadsDir, cleanFilename);

    if (!filePath.startsWith(resolvedUploadsDir + path.sep)) {
      return res.status(400).json({ success: false, error: 'Invalid upload filename' });
    }

    fs.writeFileSync(filePath, buffer);

    const url = `/uploads/${cleanFilename}`;
    return res.json({ success: true, url, mime });
  } catch (err: any) {
    console.error('Error uploading file:', err);
    return res.status(500).json({ success: false, error: err.message || 'Upload failed' });
  }
});

// Start Express + Vite Middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
