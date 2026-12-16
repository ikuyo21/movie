import type { NextRequest } from 'next/server';
import { catalogue } from '@/lib/catalogue';
import { isMediaType } from '@/lib/types';

const LONGEST = 100;

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const text = (query.get('q') ?? '').trim().slice(0, LONGEST);
  const type = query.get('type') ?? 'all';
  if (!text || (type !== 'all' && !isMediaType(type))) {
    return Response.json({ error: 'Ask with q, and type if you want only one kind.' }, { status: 400 });
  }
  return Response.json(await catalogue.search(text, type, 1), {
    headers: { 'cache-control': 'public, max-age=300' },
  });
}
