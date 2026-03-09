import { NextResponse } from 'next/server';
import { getConfig, updateConfig } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getConfig());
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const updated = updateConfig(body);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Invalid config payload' }, { status: 400 });
  }
}
