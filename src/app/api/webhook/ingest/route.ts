import { NextResponse } from 'next/server';
import { IngestPayload } from '@/lib/types';
import { processStory } from '@/lib/pipeline';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json() as IngestPayload;

    if (!body.headline || !body.source) {
      return NextResponse.json(
        { error: 'headline and source are required' },
        { status: 400 }
      );
    }

    const story = await processStory(body, 'webhook');
    return NextResponse.json(story, { status: 200 });
  } catch (err) {
    console.error('Webhook ingest error:', err);
    return NextResponse.json(
      { error: 'Internal server error during story processing' },
      { status: 500 }
    );
  }
}
