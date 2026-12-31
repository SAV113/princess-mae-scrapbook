import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_DIR = path.resolve(process.cwd(), 'scrapbook-data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STATE_FILE = path.join(DATA_DIR, 'scrapbook.json');
const MAX_BODY_BYTES = 30 * 1024 * 1024; // 30 MB

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const EXT_TO_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};

let writeQueue = Promise.resolve();

async function ensureDirs() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', reject);
  });
}

function sanitizeUploadFilename(rawName) {
  const base = path.basename(rawName);
  if (!/^[a-zA-Z0-9_-]+\.(png|jpe?g|webp|gif|avif)$/i.test(base)) {
    return null;
  }
  return base;
}

export async function handleApiRequest(req, res) {
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const pathname = reqUrl.pathname;

  if (!pathname.startsWith('/api/')) {
    return false;
  }

  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, { ok: true });
      return true;
    }

    if (req.method === 'GET' && pathname === '/api/state') {
      await ensureDirs();
      try {
        const content = await fs.readFile(STATE_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        sendJson(res, 200, { exists: true, data: parsed });
      } catch (err) {
        if (err && err.code === 'ENOENT') {
          sendJson(res, 200, { exists: false, data: null });
        } else {
          throw err;
        }
      }
      return true;
    }

    if (req.method === 'PUT' && pathname === '/api/state') {
      const payload = await readJsonBody(req);
      if (!payload || typeof payload !== 'object' || !payload.data) {
        sendJson(res, 400, { error: 'Missing data payload' });
        return true;
      }

      await ensureDirs();
      const serialized = JSON.stringify(payload.data, null, 2);

      await new Promise((resolve, reject) => {
        writeQueue = writeQueue
          .then(async () => {
            const tmpPath = `${STATE_FILE}.${crypto.randomUUID()}.tmp`;
            await fs.writeFile(tmpPath, serialized, 'utf-8');
            await fs.rename(tmpPath, STATE_FILE);
          })
          .then(resolve, reject);
      });

      sendJson(res, 200, { ok: true });
      return true;
    }

    if (req.method === 'POST' && pathname === '/api/upload') {
      const body = await readJsonBody(req);
      const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl : '';
      const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);

      if (!match) {
        sendJson(res, 400, { error: 'Invalid image dataUrl' });
        return true;
      }

      const mime = match[1].toLowerCase();
      const ext = MIME_TO_EXT[mime];
      if (!ext) {
        sendJson(res, 400, { error: `Unsupported image type: ${mime}` });
        return true;
      }

      const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
      await ensureDirs();
      const filename = `img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
      await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

      sendJson(res, 200, { url: `/api/uploads/${filename}` });
      return true;
    }

    if (pathname.startsWith('/api/uploads/')) {
      const rawName = decodeURIComponent(pathname.slice('/api/uploads/'.length));
      const safeName = sanitizeUploadFilename(rawName);
      if (!safeName) {
        sendJson(res, 400, { error: 'Invalid filename' });
        return true;
      }

      const filePath = path.join(UPLOADS_DIR, safeName);

      if (req.method === 'GET') {
        try {
          const data = await fs.readFile(filePath);
          const ext = path.extname(safeName).slice(1).toLowerCase();
          res.statusCode = 200;
          res.setHeader('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          res.end(data);
        } catch (err) {
          if (err && err.code === 'ENOENT') {
            sendJson(res, 404, { error: 'Image not found' });
          } else {
            throw err;
          }
        }
        return true;
      }

      if (req.method === 'DELETE') {
        try {
          await fs.unlink(filePath);
        } catch (err) {
          if (!err || err.code !== 'ENOENT') {
            throw err;
          }
        }
        sendJson(res, 200, { ok: true });
        return true;
      }
    }

    sendJson(res, 404, { error: 'API route not found' });
    return true;
  } catch (error) {
    console.error('[scrapbook-storage]', error);
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : 'Internal storage error',
    });
    return true;
  }
}

export function createStorageMiddleware() {
  return (req, res, next) => {
    if (!req.url || !req.url.startsWith('/api/')) {
      next();
      return;
    }

    handleApiRequest(req, res).then((handled) => {
      if (!handled) {
        next();
      }
    });
  };
}
