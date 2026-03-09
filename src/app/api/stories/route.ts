import { NextResponse } from 'next/server';
import { storyStore } from '@/lib/store';
import { Severity, Category } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const severity = searchParams.get('severity') as Severity | null;
  const category = searchParams.get('category') as Category | null;

  const stories = storyStore.getFiltered(
    severity || undefined,
    category || undefined
  );

  return NextResponse.json({
    stories,
    count: stories.length,
    timestamp: new Date().toISOString(),
  });
}
