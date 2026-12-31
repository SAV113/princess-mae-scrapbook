import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'scrapbook-data');
const STATE_FILE = path.join(DATA_DIR, 'scrapbook.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const PUBLIC_DIR = path.join(ROOT, 'public');
const SEED_UPLOADS_DIR = path.join(PUBLIC_DIR, 'seed-uploads');
const SEED_STATE_FILE = path.join(PUBLIC_DIR, 'seed-state.json');

async function cleanSeedOutputs() {
  await fs.rm(SEED_UPLOADS_DIR, { recursive: true, force: true });
  await fs.rm(SEED_STATE_FILE, { force: true });
}

async function syncStaticSeed() {
  let rawState;
  try {
    rawState = await fs.readFile(STATE_FILE, 'utf-8');
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      await cleanSeedOutputs();
      console.log('No local scrapbook-data found; static build will use starter defaults.');
      return;
    }
    throw err;
  }

  const parsed = JSON.parse(rawState);
  const referencedFiles = new Set();

  const rewriteUploadUrl = (url) => {
    if (typeof url !== 'string' || !url.startsWith('/api/uploads/')) return url;
    const filename = path.basename(url);
    referencedFiles.add(filename);
    return `/seed-uploads/${filename}`;
  };

  if (parsed.hero && parsed.hero.heroPhotoUrl) {
    parsed.hero.heroPhotoUrl = rewriteUploadUrl(parsed.hero.heroPhotoUrl);
  }

  if (Array.isArray(parsed.memories)) {
    parsed.memories = parsed.memories.map((item) => ({
      ...item,
      imageUrl: rewriteUploadUrl(item.imageUrl),
    }));
  }

  await cleanSeedOutputs();
  await fs.mkdir(SEED_UPLOADS_DIR, { recursive: true });

  let copiedCount = 0;
  for (const filename of referencedFiles) {
    const src = path.join(UPLOADS_DIR, filename);
    const dest = path.join(SEED_UPLOADS_DIR, filename);
    try {
      await fs.copyFile(src, dest);
      copiedCount += 1;
    } catch (err) {
      if (!err || err.code !== 'ENOENT') throw err;
    }
  }

  const serializedData = JSON.stringify(parsed);
  const seedSignature = crypto.createHash('sha256').update(serializedData).digest('hex').slice(0, 16);

  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await fs.writeFile(
    SEED_STATE_FILE,
    JSON.stringify({ seedSignature, data: parsed }, null, 2),
    'utf-8',
  );

  console.log(`Synced static keepsake seed (${copiedCount} photo(s)) for Netlify/static hosting.`);
}

syncStaticSeed().catch((err) => {
  console.error('[sync-static-seed]', err);
  process.exit(1);
});
