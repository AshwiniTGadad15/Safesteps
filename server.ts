import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import {
  ALLOWED_CATEGORIES,
  ALLOWED_STATUSES,
  dataStore,
  type ReportCategory,
  type ReportStatus,
} from './server/store.ts';
import { fetchCivicPlaces, searchLocations } from './server/mapService.ts';

const PORT = 3000;
const app = express();

// Trust first proxy when deployed behind Cloud Run / reverse proxy
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(express.json({ limit: '1mb' }));

// Prepare uploads directory safely confined inside workspace
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// In-memory moderator bearer session tokens (never stored in browser localStorage)
const moderatorSessions = new Map<string, number>();
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  moderatorSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isValidModeratorToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const expiresAt = moderatorSessions.get(token);
  if (!expiresAt) return false;
  if (expiresAt < Date.now()) {
    moderatorSessions.delete(token);
    return false;
  }
  return true;
}

function requireModerator(req: Request, res: Response, next: NextFunction): void {
  if (!isValidModeratorToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Moderator authentication required.' });
    return;
  }
  next();
}

// Simple per-IP sliding window rate limiter for public POST endpoints
const rateBuckets = new Map<string, number[]>();
function rateLimit(maxPerMinute: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const recent = (rateBuckets.get(key) || []).filter((t) => now - t < 60_000);
    if (recent.length >= maxPerMinute) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    recent.push(now);
    rateBuckets.set(key, recent);
    next();
  };
}

// Multer memory storage with strict size cap; magic-byte check performed before disk write
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

function detectImageExtension(buffer: Buffer): '.jpg' | '.png' | '.webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return '.jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

// System status (storage mode transparency)
app.get('/api/system/status', async (_req, res) => {
  const auth = await dataStore.getModerationAuthState();
  res.json({
    ...dataStore.getStatus(),
    moderationMode: auth.mode,
  });
});

// Map geocoding & civic location proxy endpoints
app.get('/api/map/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  if (q.trim().length < 2) {
    res.json({ results: [] });
    return;
  }
  const results = await searchLocations(q);
  res.json({ results });
});

app.get('/api/map/places', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radius = req.query.radius ? Number(req.query.radius) : 2500;

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
    return;
  }

  const data = await fetchCivicPlaces(lat, lng, Number.isFinite(radius) ? radius : 2500);
  res.json(data);
});

// Community reports endpoints
app.get('/api/reports', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const includeHidden =
    req.query.includeHidden === 'true' && isValidModeratorToken(req.headers.authorization);

  const reports = await dataStore.listReports({ category, status, search, includeHidden });
  res.json({ reports, storageMode: dataStore.getStatus().storageMode });
});

app.post('/api/reports', rateLimit(15), upload.single('photo'), async (req, res) => {
  const category = typeof req.body.category === 'string' ? req.body.category.trim() : '';
  const location = typeof req.body.location === 'string' ? req.body.location.trim() : '';
  const city = typeof req.body.city === 'string' ? req.body.city.trim() : '';
  const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
  const observedAtRaw = typeof req.body.observedAt === 'string' ? req.body.observedAt.trim() : '';

  if (!ALLOWED_CATEGORIES.includes(category as ReportCategory)) {
    res.status(400).json({ error: 'Please choose a valid report category.' });
    return;
  }
  if (location.length < 4 || location.length > 180) {
    res.status(400).json({ error: 'Please provide a clear public area or landmark (4–180 characters).' });
    return;
  }
  if (description.length < 15 || description.length > 1200) {
    res.status(400).json({
      error: 'Please describe the public-space safety observation in 15–1200 characters.',
    });
    return;
  }

  const parsedDate = observedAtRaw ? new Date(observedAtRaw) : new Date();
  const observedAt = Number.isNaN(parsedDate.getTime())
    ? new Date().toISOString()
    : parsedDate.toISOString();

  const rawLat = req.body.lat !== undefined && req.body.lat !== '' ? Number(req.body.lat) : null;
  const rawLng = req.body.lng !== undefined && req.body.lng !== '' ? Number(req.body.lng) : null;
  const lat = rawLat !== null && Number.isFinite(rawLat) && Math.abs(rawLat) <= 90 ? rawLat : null;
  const lng = rawLng !== null && Number.isFinite(rawLng) && Math.abs(rawLng) <= 180 ? rawLng : null;

  let photoUrl: string | null = null;
  if (req.file) {
    const ext = detectImageExtension(req.file.buffer);
    if (!ext) {
      res.status(400).json({
        error: 'Only valid JPEG, PNG, or WebP images up to 5 MB are accepted.',
      });
      return;
    }
    const safeFilename = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(targetPath, req.file.buffer);
    photoUrl = `/api/uploads/${safeFilename}`;
  }

  const report = await dataStore.createReport({
    category: category as ReportCategory,
    location,
    city: city || 'Public Area',
    lat,
    lng,
    description,
    observedAt,
    photoUrl,
  });

  res.status(201).json({
    report,
    message:
      'Report submitted as an Unverified Community Report. Personal details are automatically redacted and moderation review is required before verification.',
  });
});

// Safe uploaded photo delivery with path confinement and sandbox headers
app.get('/api/uploads/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(filename)) {
    res.status(400).json({ error: 'Invalid image identifier.' });
    return;
  }

  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }

  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };
  const ext = path.extname(filename);
  res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(resolved);
});

// Moderation authentication & report status management
app.get('/api/moderation/status', async (req, res) => {
  const state = await dataStore.getModerationAuthState();
  res.json({
    mode: state.mode,
    authenticated: isValidModeratorToken(req.headers.authorization),
  });
});

app.post('/api/moderation/claim', rateLimit(10), async (req, res) => {
  const passcode = typeof req.body.passcode === 'string' ? req.body.passcode.trim() : '';
  if (passcode.length < 8 || passcode.length > 100) {
    res.status(400).json({ error: 'Choose a moderator passcode of at least 8 characters.' });
    return;
  }

  const result = await dataStore.claimModeratorPasscode(passcode);
  if (!result.ok) {
    res.status(409).json({ error: result.error });
    return;
  }

  const token = createSessionToken();
  res.status(201).json({
    token,
    message: 'Moderator passcode initialized and signed in.',
  });
});

app.post('/api/moderation/login', rateLimit(10), async (req, res) => {
  const passcode = typeof req.body.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode) {
    res.status(400).json({ error: 'Moderator passcode is required.' });
    return;
  }

  const valid = await dataStore.verifyModeratorPasscode(passcode);
  if (!valid) {
    res.status(401).json({ error: 'Invalid moderator passcode.' });
    return;
  }

  const token = createSessionToken();
  res.json({ token });
});

app.post('/api/moderation/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    moderatorSessions.delete(authHeader.slice(7).trim());
  }
  res.json({ ok: true });
});

app.patch('/api/reports/:id/status', requireModerator, async (req, res) => {
  const id = String(req.params.id || '').trim();
  const status = typeof req.body.status === 'string' ? req.body.status.trim() : '';
  const verificationNote =
    typeof req.body.verificationNote === 'string' ? req.body.verificationNote.trim() : undefined;

  if (!id || !ALLOWED_STATUSES.includes(status as ReportStatus)) {
    res.status(400).json({ error: 'Valid report ID and moderation status are required.' });
    return;
  }

  const updated = await dataStore.updateReportStatus(id, status as ReportStatus, verificationNote);
  if (!updated) {
    res.status(404).json({ error: 'Report not found.' });
    return;
  }

  res.json({ report: updated });
});

// Contact & Feedback endpoints
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/api/contact', rateLimit(10), async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  const subject = typeof req.body.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    res.status(400).json({ error: 'Please enter your name (2–120 characters).' });
    return;
  }
  if (!EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (subject.length < 3 || subject.length > 180) {
    res.status(400).json({ error: 'Please enter a subject (3–180 characters).' });
    return;
  }
  if (message.length < 10 || message.length > 2000) {
    res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
    return;
  }

  const saved = await dataStore.createContact({ name, email, subject, message });
  res.status(201).json({
    id: saved.id,
    message: 'Thank you for reaching out. Your message has been recorded by the SafeSteps team.',
  });
});

app.post('/api/feedback', rateLimit(10), async (req, res) => {
  const category = typeof req.body.category === 'string' ? req.body.category.trim() : 'General';
  const rating = Number(req.body.rating);
  const suggestion = typeof req.body.suggestion === 'string' ? req.body.suggestion.trim() : '';

  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Please select a rating between 1 and 5.' });
    return;
  }
  if (suggestion.length < 8 || suggestion.length > 1500) {
    res.status(400).json({ error: 'Please share a suggestion of at least 8 characters.' });
    return;
  }

  const saved = await dataStore.createFeedback({ category, rating, suggestion });
  res.status(201).json({
    id: saved.id,
    message: 'Feedback received. Thank you for helping improve SafeSteps.',
  });
});

// Handle multer file size errors gracefully
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ error: 'Uploaded photo must be 5 MB or smaller.' });
    return;
  }
  next(err);
});

async function startServer() {
  await dataStore.init();

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SafeSteps server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SafeSteps server:', err);
  process.exit(1);
});
