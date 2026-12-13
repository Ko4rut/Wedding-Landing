import { appendFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Wish } from '../app/wish-types';

const KEY = 'wedding:{guestbook}:wishes:v1';
const LIMIT = 2000;

function config() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url, token };
  if (url || token || process.env.NODE_ENV === 'production') {
    throw new Error('Guestbook storage is not configured');
  }
  return null;
}

async function redis<T>(command: (string | number)[]): Promise<T> {
  const settings = config();
  if (!settings) throw new Error('Redis is not configured');
  const response = await fetch(settings.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + settings.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json() as { result: T; error?: string };
  if (!response.ok || data.error) throw new Error('Guestbook storage request failed');
  return data.result;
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
  const rows = await redis<string[]>(['LRANGE', KEY, 0, LIMIT - 1]);
  return rows.map(row => JSON.parse(row) as Wish);
}

// Serialize dev writes so simultaneous submissions do not race the capacity check.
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

  // Atomically cap storage without deleting older wishes and limit burst writes globally.
  const script = "if redis.call('LLEN', KEYS[1]) >= tonumber(ARGV[1]) then return -1 end; local count = redis.call('INCR', KEYS[2]); if count == 1 then redis.call('EXPIRE', KEYS[2], 60) end; if count > 40 then return -2 end; return redis.call('LPUSH', KEYS[1], ARGV[2])";
  const result = await redis<number>(['EVAL', script, 2, KEY, 'wedding:{guestbook}:rate:v1', LIMIT, JSON.stringify(wish)]);
  return result === -1 ? 'full' : result === -2 ? 'busy' : 'saved';
}
