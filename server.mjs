import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { handleApiRequest } from './server/storageMiddleware.mjs';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const PORT = Number(process.env.PORT) || 3000;

const STATIC_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.url && req.url.startsWith('/api/')) {
      const handled = await handleApiRequest(req, res);
      if (handled) return;
    }

    const url = new URL(req.url || '/', 'http://localhost');
    const cleanRel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    let filePath = path.resolve(DIST_DIR, cleanRel || 'index.html');

    if (!filePath.startsWith(DIST_DIR)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    let data;
    try {
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      data = await fs.readFile(filePath);
    } catch {
      filePath = path.join(DIST_DIR, 'index.html');
      data = await fs.readFile(filePath);
    }

    const ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', STATIC_MIME[ext] || 'application/octet-stream');
    if (ext === '.html') {
      res.setHeader('Cache-Control', 'no-store, must-revalidate');
    } else if (cleanRel.startsWith('assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    res.end(data);
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.end('Build not found. Please run "npm run build" first.');
  }
});

server.listen(PORT, () => {
  console.log(`\n  Benjamin & Princess Mae Scrapbook running at http://localhost:${PORT}\n`);
});
