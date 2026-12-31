import type { ScrapbookData } from '../types/scrapbook';

const BUCKET_NAME = 'scrapbook-photos';
const ROW_ID = 'main';

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

function getConfig(): { url: string; anonKey: string } | null {
  const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!rawUrl || !rawKey) return null;
  if (rawUrl.includes('YOUR_PROJECT_REF') || rawKey.includes('YOUR_SUPABASE')) return null;
  return {
    url: rawUrl.replace(/\/+$/, ''),
    anonKey: rawKey,
  };
}

export function isSupabaseConfigured(): boolean {
  return getConfig() !== null;
}

function isJwtToken(token: string): boolean {
  return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token);
}

function buildHeaders(anonKey: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: anonKey,
    ...extra,
  };
  // Legacy JWT anon keys use Authorization: Bearer; newer sb_publishable_ keys must only go in apikey
  if (isJwtToken(anonKey)) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

export async function fetchSupabaseState(): Promise<ScrapbookData | null> {
  const cfg = getConfig();
  if (!cfg) return null;

  const endpoint = `${cfg.url}/rest/v1/scrapbook_state?id=eq.${ROW_ID}&select=data`;
  const res = await fetch(endpoint, {
    headers: buildHeaders(cfg.anonKey),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Supabase read failed (${res.status})`);
  }

  const rows = (await res.json()) as Array<{ data: ScrapbookData }>;
  if (!Array.isArray(rows) || rows.length === 0 || !rows[0]?.data) {
    return null;
  }
  return rows[0].data;
}

export async function saveSupabaseState(data: ScrapbookData): Promise<void> {
  const cfg = getConfig();
  if (!cfg) throw new Error('Supabase is not configured');

  const endpoint = `${cfg.url}/rest/v1/scrapbook_state?on_conflict=id`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: buildHeaders(cfg.anonKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify({
      id: ROW_ID,
      data,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase save failed (${res.status}): ${errText}`);
  }
}

export async function uploadBlobToSupabase(blob: Blob, preferredName?: string): Promise<string> {
  const cfg = getConfig();
  if (!cfg) throw new Error('Supabase is not configured');

  const mime = (blob.type || 'image/jpeg').toLowerCase();
  const ext = MIME_TO_EXT[mime] || 'jpg';
  const safeSlug = preferredName
    ? preferredName.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24)
    : 'photo';
  const randomPart =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  const objectName = `${safeSlug || 'photo'}_${Date.now()}_${randomPart}.${ext}`;

  const uploadUrl = `${cfg.url}/storage/v1/object/${BUCKET_NAME}/${objectName}`;
  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers: buildHeaders(cfg.anonKey, {
      'Content-Type': mime,
      'x-upsert': 'true',
    }),
    body: blob,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase photo upload failed (${res.status}): ${errText}`);
  }

  return `${cfg.url}/storage/v1/object/public/${BUCKET_NAME}/${objectName}`;
}

export async function deleteSupabasePhotoByUrl(url: string | null | undefined): Promise<void> {
  const cfg = getConfig();
  if (!cfg || !url) return;

  const prefix = `${cfg.url}/storage/v1/object/public/${BUCKET_NAME}/`;
  if (!url.startsWith(prefix)) return;

  const objectName = url.slice(prefix.length);
  if (!objectName || objectName.includes('..')) return;

  try {
    await fetch(`${cfg.url}/storage/v1/object/${BUCKET_NAME}/${objectName}`, {
      method: 'DELETE',
      headers: buildHeaders(cfg.anonKey),
    });
  } catch {
    // Non-fatal cleanup
  }
}
