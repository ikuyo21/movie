import type { NextRequest } from 'next/server';
import { catalogue } from '@/lib/catalogue';
import { isMediaType } from '@/lib/types';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const type = query.get('type') ?? '';
  const id = query.get('id') ?? '';
  const season = Number(query.get('season'));
  if (!isMediaType(type) || !/^[\w-]+$/.test(id) || !Number.isInteger(season) || season < 0) {
    return Response.json({ error: 'Ask with type, id and season.' }, { status: 400 });
  }
  return Response.json(await catalogue.season(type, id, season));
}
