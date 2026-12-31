import { createDefaultScrapbookData } from '../data/defaults';
import type { ScrapbookData } from '../types/scrapbook';
import {
  deleteSupabasePhotoByUrl,
  fetchSupabaseState,
  isSupabaseConfigured,
  saveSupabaseState,
  uploadBlobToSupabase,
} from './supabaseStorage';

export type StorageBackend = 'supabase' | 'local-disk' | 'browser-idb';

const DB_NAME = 'benjamin_princess_mae_scrapbook';
const DB_VERSION = 1;
const STORE_NAME = 'scrapbook_store';
const STATE_KEY = 'scrapbook_state';
const LS_FALLBACK_KEY = 'benjamin_princess_mae_scrapbook_v1';
const LS_SEED_SIG_KEY = 'benjamin_princess_mae_seed_sig';
const LS_LOCAL_EDITED_KEY = 'benjamin_princess_mae_local_edited';

let serverAvailableCache: boolean | null = null;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

async function readFromIdb(): Promise<ScrapbookData | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as ScrapbookData | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(LS_FALLBACK_KEY);
      return raw ? (JSON.parse(raw) as ScrapbookData) : null;
    } catch {
      return null;
    }
  }
}

async function writeToIdb(data: ScrapbookData): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors in secondary localStorage fallback
    }
  }
}

export async function checkServerAvailable(): Promise<boolean> {
  if (serverAvailableCache !== null) return serverAvailableCache;
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      serverAvailableCache = false;
      return false;
    }
    const payload = (await res.json()) as { ok?: boolean };
    serverAvailableCache = payload?.ok === true;
  } catch {
    serverAvailableCache = false;
  }
  return serverAvailableCache;
}

function mergeWithDefaults(candidate: Partial<ScrapbookData> | null): ScrapbookData {
  const defaults = createDefaultScrapbookData();
  if (!candidate || typeof candidate !== 'object') {
    return defaults;
  }

  return {
    version: candidate.version ?? defaults.version,
    startDateIso: candidate.startDateIso || defaults.startDateIso,
    hero: {
      ...defaults.hero,
      ...(candidate.hero || {}),
    },
    memories: Array.isArray(candidate.memories) ? candidate.memories : defaults.memories,
    timeline:
      Array.isArray(candidate.timeline) && candidate.timeline.length > 0
        ? candidate.timeline
        : defaults.timeline,
    letters:
      Array.isArray(candidate.letters) && candidate.letters.length > 0
        ? candidate.letters
        : defaults.letters,
    activeLetterId: candidate.activeLetterId || defaults.activeLetterId,
    reasons: Array.isArray(candidate.reasons) ? candidate.reasons : defaults.reasons,
    surprises:
      Array.isArray(candidate.surprises) && candidate.surprises.length > 0
        ? candidate.surprises
        : defaults.surprises,
    dreams: Array.isArray(candidate.dreams) ? candidate.dreams : defaults.dreams,
  };
}

async function fetchStaticSeed(): Promise<{
  seedSignature: string;
  data: ScrapbookData;
} | null> {
  try {
    const res = await fetch('/seed-state.json', { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) return null;
    const payload = (await res.json()) as { seedSignature?: string; data?: ScrapbookData };
    if (!payload?.data) return null;
    return {
      seedSignature: payload.seedSignature || 'static',
      data: mergeWithDefaults(payload.data),
    };
  } catch {
    return null;
  }
}

async function migrateImagesToSupabase(source: ScrapbookData): Promise<ScrapbookData> {
  const cloned: ScrapbookData = JSON.parse(JSON.stringify(source));

  const migrateUrl = async (url: string, label?: string): Promise<string> => {
    if (!url || url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('data:image/svg+xml')) return url;
    try {
      const res = await fetch(url);
      if (!res.ok) return url;
      const blob = await res.blob();
      return await uploadBlobToSupabase(blob, label);
    } catch {
      return url;
    }
  };

  if (cloned.hero.heroPhotoUrl) {
    cloned.hero.heroPhotoUrl = await migrateUrl(cloned.hero.heroPhotoUrl, 'hero');
  }

  cloned.memories = await Promise.all(
    cloned.memories.map(async (item, idx) => ({
      ...item,
      imageUrl: await migrateUrl(item.imageUrl, `memory_${idx + 1}`),
    })),
  );

  return cloned;
}

export async function loadScrapbookState(): Promise<{
  data: ScrapbookData;
  backend: StorageBackend;
}> {
  if (isSupabaseConfigured()) {
    try {
      const remote = await fetchSupabaseState();
      if (remote) {
        const merged = mergeWithDefaults(remote);
        await writeToIdb(merged);
        return { data: merged, backend: 'supabase' };
      }

      // First-time Supabase initialization: migrate local/seed/IDB photos & text
      let initialSource: ScrapbookData | null = null;
      const hasServer = await checkServerAvailable();
      if (hasServer) {
        try {
          const res = await fetch('/api/state', { cache: 'no-store' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.includes('application/json')) {
            const json = (await res.json()) as { exists: boolean; data: ScrapbookData | null };
            if (json.exists && json.data) initialSource = mergeWithDefaults(json.data);
          }
        } catch {
          // ignore
        }
      }

      if (!initialSource) {
        const seed = await fetchStaticSeed();
        if (seed) initialSource = seed.data;
      }

      if (!initialSource) {
        const cached = await readFromIdb();
        if (cached) initialSource = mergeWithDefaults(cached);
      }

      const readyToMigrate = initialSource || createDefaultScrapbookData();
      const migrated = await migrateImagesToSupabase(readyToMigrate);
      await saveSupabaseState(migrated);
      await writeToIdb(migrated);
      return { data: migrated, backend: 'supabase' };
    } catch {
      const cached = await readFromIdb();
      if (cached) {
        return { data: mergeWithDefaults(cached), backend: 'supabase' };
      }
    }
  }

  const hasServer = await checkServerAvailable();

  if (hasServer) {
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = (await res.json()) as { exists: boolean; data: ScrapbookData | null };
        if (json.exists && json.data) {
          const merged = mergeWithDefaults(json.data);
          await writeToIdb(merged);
          return { data: merged, backend: 'local-disk' };
        }
      }
    } catch {
      serverAvailableCache = false;
    }
  }

  const fromIdb = await readFromIdb();

  if (!hasServer) {
    const seed = await fetchStaticSeed();
    let prevSig: string | null = null;
    let hasLocalEdits = false;
    try {
      prevSig = localStorage.getItem(LS_SEED_SIG_KEY);
      hasLocalEdits = localStorage.getItem(LS_LOCAL_EDITED_KEY) === '1';
    } catch {
      // Ignore storage access restrictions
    }

    if (seed && (!fromIdb || (seed.seedSignature !== prevSig && !hasLocalEdits))) {
      await writeToIdb(seed.data);
      try {
        localStorage.setItem(LS_SEED_SIG_KEY, seed.seedSignature);
      } catch {
        // Ignore
      }
      return { data: seed.data, backend: 'browser-idb' };
    }
  }

  if (fromIdb) {
    const merged = mergeWithDefaults(fromIdb);
    if (hasServer) {
      await saveScrapbookState(merged);
      return { data: merged, backend: 'local-disk' };
    }
    return { data: merged, backend: 'browser-idb' };
  }

  const defaults = createDefaultScrapbookData();
  await saveScrapbookState(defaults);
  return {
    data: defaults,
    backend: (await checkServerAvailable()) ? 'local-disk' : 'browser-idb',
  };
}

export async function saveScrapbookState(data: ScrapbookData): Promise<void> {
  await writeToIdb(data);

  if (isSupabaseConfigured()) {
    await saveSupabaseState(data);
    return;
  }

  const hasServer = await checkServerAvailable();
  if (!hasServer) {
    try {
      localStorage.setItem(LS_LOCAL_EDITED_KEY, '1');
    } catch {
      // Ignore
    }
    return;
  }

  const res = await fetch('/api/state', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  });
  if (!res.ok) {
    throw new Error('Failed to save to local disk storage');
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(file: File, maxDimension = 1600): Promise<string> {
  // Keep animated GIFs or tiny files intact
  if (file.type === 'image/gif' || file.size <= 220 * 1024) {
    return readFileAsDataUrl(file);
  }

  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return readFileAsDataUrl(file);
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close();

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(outputType, 0.88);
    // If PNG compression became larger than original, try JPEG unless transparency needed
    if (outputType === 'image/png' && dataUrl.length > file.size * 1.45) {
      return canvas.toDataURL('image/jpeg', 0.9);
    }
    return dataUrl;
  } catch {
    return readFileAsDataUrl(file);
  }
}

export async function uploadScrapbookImage(file: File): Promise<string> {
  const dataUrl = await compressImageToDataUrl(file);

  if (isSupabaseConfigured()) {
    const blob = await fetch(dataUrl).then((r) => r.blob());
    return uploadBlobToSupabase(blob, file.name.replace(/\.[^.]+$/, ''));
  }

  const hasServer = await checkServerAvailable();
  if (hasServer) {
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      if (res.ok) {
        const payload = (await res.json()) as { url: string };
        if (payload.url) return payload.url;
      }
    } catch {
      // Fall back to embedded Data URL stored in IndexedDB
    }
  }

  return dataUrl;
}

export async function deleteUploadedImageIfManaged(url: string | null | undefined): Promise<void> {
  if (!url) return;

  if (isSupabaseConfigured()) {
    await deleteSupabasePhotoByUrl(url);
  }

  if (url.startsWith('/api/uploads/')) {
    const hasServer = await checkServerAvailable();
    if (!hasServer) return;
    try {
      await fetch(url, { method: 'DELETE' });
    } catch {
      // Non-fatal cleanup
    }
  }
}

async function resolveImageUrlToDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

export async function exportPortableBackup(data: ScrapbookData): Promise<string> {
  const cloned: ScrapbookData = JSON.parse(JSON.stringify(data));
  if (cloned.hero.heroPhotoUrl) {
    cloned.hero.heroPhotoUrl = await resolveImageUrlToDataUrl(cloned.hero.heroPhotoUrl);
  }
  cloned.memories = await Promise.all(
    cloned.memories.map(async (item) => ({
      ...item,
      imageUrl: await resolveImageUrlToDataUrl(item.imageUrl),
    })),
  );
  return JSON.stringify(cloned, null, 2);
}

export async function importPortableBackup(rawJson: string): Promise<ScrapbookData> {
  const parsed = JSON.parse(rawJson) as Partial<ScrapbookData>;
  const merged = mergeWithDefaults(parsed);

  if (isSupabaseConfigured()) {
    const migrated = await migrateImagesToSupabase(merged);
    await saveScrapbookState(migrated);
    return migrated;
  }

  const hasServer = await checkServerAvailable();

  if (hasServer) {
    const uploadIfDataUrl = async (url: string): Promise<string> => {
      if (!url.startsWith('data:image/')) return url;
      // Leave SVG keepsake art inline
      if (url.startsWith('data:image/svg+xml')) return url;
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl: url }),
        });
        if (res.ok) {
          const out = (await res.json()) as { url: string };
          return out.url || url;
        }
      } catch {
        // Keep dataUrl if upload fails
      }
      return url;
    };

    if (merged.hero.heroPhotoUrl) {
      merged.hero.heroPhotoUrl = await uploadIfDataUrl(merged.hero.heroPhotoUrl);
    }
    merged.memories = await Promise.all(
      merged.memories.map(async (mem) => ({
        ...mem,
        imageUrl: await uploadIfDataUrl(mem.imageUrl),
      })),
    );
  }

  await saveScrapbookState(merged);
  return merged;
}
