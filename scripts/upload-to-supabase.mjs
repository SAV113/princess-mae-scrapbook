import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'scrapbook-data');
const STATE_FILE = path.join(DATA_DIR, 'scrapbook.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const BUCKET = 'scrapbook-photos';

const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

async function loadEnvFile() {
  for (const envName of ['.env.local', '.env']) {
    try {
      const content = await fs.readFile(path.join(ROOT, envName), 'utf-8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    } catch {
      // ignore missing env file
    }
  }
}

async function main() {
  await loadEnvFile();

  const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !anonKey || supabaseUrl.includes('YOUR_PROJECT_REF')) {
    console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
    process.exit(1);
  }

  let rawState;
  try {
    rawState = await fs.readFile(STATE_FILE, 'utf-8');
  } catch {
    console.error('No scrapbook-data/scrapbook.json found to upload.');
    process.exit(1);
  }

  const data = JSON.parse(rawState);

  const buildHeaders = (extra = {}) => {
    const headers = {
      apikey: anonKey,
      ...extra,
    };
    if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(anonKey)) {
      headers.Authorization = `Bearer ${anonKey}`;
    }
    return headers;
  };

  const uploadLocalImage = async (url) => {
    if (typeof url !== 'string' || !url.startsWith('/api/uploads/')) return url;
    const filename = path.basename(url);
    const localPath = path.join(UPLOADS_DIR, filename);
    const buffer = await fs.readFile(localPath);
    const ext = path.extname(filename).toLowerCase();
    const mime = EXT_TO_MIME[ext] || 'image/jpeg';

    const uploadEndpoint = `${supabaseUrl}/storage/v1/object/${BUCKET}/${filename}`;
    const res = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: buildHeaders({
        'Content-Type': mime,
        'x-upsert': 'true',
      }),
      body: buffer,
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`Failed uploading ${filename}: ${res.status} ${txt}`);
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${filename}`;
    console.log(`  ✓ Uploaded ${filename}`);
    return publicUrl;
  };

  if (data.hero && data.hero.heroPhotoUrl) {
    data.hero.heroPhotoUrl = await uploadLocalImage(data.hero.heroPhotoUrl);
  }

  if (Array.isArray(data.memories)) {
    for (const memory of data.memories) {
      memory.imageUrl = await uploadLocalImage(memory.imageUrl);
    }
  }

  const saveRes = await fetch(`${supabaseUrl}/rest/v1/scrapbook_state?on_conflict=id`, {
    method: 'POST',
    headers: buildHeaders({
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify({
      id: 'main',
      data,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!saveRes.ok) {
    const txt = await saveRes.text().catch(() => '');
    throw new Error(`Failed saving state to Supabase: ${saveRes.status} ${txt}`);
  }

  console.log('\n✓ All local photos and scrapbook text are now synced to Supabase!\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
