import { NextResponse } from 'next/server';
import { startPolling, stopPolling, isPollingActive } from '@/lib/news-poller';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ active: isPollingActive() });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body.action;

    if (action === 'start') {
      startPolling();
      return NextResponse.json({ active: true, message: 'Polling started' });
    } else if (action === 'stop') {
      stopPolling();
      return NextResponse.json({ active: false, message: 'Polling stopped' });
    }

    return NextResponse.json({ error: 'Invalid action. Use "start" or "stop"' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
