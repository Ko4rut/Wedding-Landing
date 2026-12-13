import { appendFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Wish } from '../app/wish-types';

const LIMIT = 2000;
function config() {
  const url = process.env.GOOGLE_SHEETS_WEB_APP_URL;
  const secret = process.env.GOOGLE_SHEETS_SECRET;
  if (url && secret) {
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) throw new Error('Invalid Google Apps Script URL');
    return { url, secret };
  }
  if (url || secret || process.env.NODE_ENV === 'production') throw new Error('Guestbook storage is not configured');
  return null;
}

async function sheets(action: 'list' | 'append', wish?: Wish) {
  const settings = config();
  if (!settings) throw new Error('Google Sheets is not configured');
  const response = await fetch(settings.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, secret: settings.secret, wish }),
    cache: 'no-store',
    redirect: 'follow',
    signal: AbortSignal.timeout(18000),
  });
  const data = await response.json() as { ok: boolean; wishes?: Wish[]; status?: 'saved' | 'full' | 'busy' };
  if (!response.ok || !data.ok) throw new Error('Guestbook storage request failed');
  return data;
}

const localDir = path.join(process.cwd(), '.data');
const localFile = path.join(localDir, 'wishes.jsonl');

async function localWishes(): Promise<Wish[]> {
  try {
    const raw = await readFile(localFile, 'utf8');
    return raw.split('\n').filter(Boolean).map(line => JSON.parse(line) as Wish).reverse();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

export async function listWishes(): Promise<Wish[]> {
  if (!config()) return localWishes();
  const data = await sheets('list');
  if (!Array.isArray(data.wishes)) throw new Error('Invalid guestbook response');
  return data.wishes;
}

// Serialize local development writes.
let queue: Promise<unknown> = Promise.resolve();
export async function saveWish(wish: Wish): Promise<'saved' | 'full' | 'busy'> {
  if (!config()) {
    const task = queue.then(async () => {
      if ((await localWishes()).length >= LIMIT) return 'full' as const;
      await mkdir(localDir, { recursive: true });
      await appendFile(localFile, JSON.stringify(wish) + '\n', 'utf8');
      return 'saved' as const;
    });
    queue = task.catch(() => {});
    return task;
  }
  const data = await sheets('append', wish);
  if (data.status !== 'saved' && data.status !== 'full' && data.status !== 'busy') throw new Error('Invalid guestbook response');
  return data.status;
}
