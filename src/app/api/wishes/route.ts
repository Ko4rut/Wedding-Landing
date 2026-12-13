import { randomUUID } from 'node:crypto';
import { connection, NextResponse } from 'next/server';
import { parseWishInput, type Wish } from '../../wish-types';
import { listWishes, saveWish } from '../../../lib/wishes-store';

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET() {
  // Read the guestbook only at request time, never during prerendering.
  await connection();
  try {
    return json({ wishes: await listWishes() });
  } catch {
    return json({ error: 'Sổ lời chúc chưa sẵn sàng. Vui lòng thử lại sau.' }, 503);
  }
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return json({ error: 'Dữ liệu không hợp lệ.' }, 415);
  }
  let value: unknown;
  try {
    if (Number(request.headers.get('content-length') || 0) > 8192) return json({ error: 'Lời chúc quá dài.' }, 413);
    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > 8192) return json({ error: 'Lời chúc quá dài.' }, 413);
    value = JSON.parse(raw);
  } catch {
    return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
  }
  const input = parseWishInput(value);
  if (!input) return json({ error: 'Nhập tên (tối đa 80 ký tự) và lời chúc (tối đa 500 ký tự).' }, 400);
  const wish: Wish = { id: randomUUID(), ...input, createdAt: new Date().toISOString() };
  try {
    const result = await saveWish(wish);
    if (result === 'full') return json({ error: 'Sổ lời chúc đã đầy.' }, 409);
    if (result === 'busy') return json({ error: 'Đang có nhiều lời chúc được gửi. Vui lòng thử lại sau một phút.' }, 429);
    return json({ wish }, 201);
  } catch {
    return json({ error: 'Chưa lưu được lời chúc. Vui lòng thử lại sau.' }, 503);
  }
}
