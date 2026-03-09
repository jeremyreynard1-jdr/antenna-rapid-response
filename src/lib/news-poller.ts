import { XMLParser } from 'fast-xml-parser';
import { IngestPayload } from './types';
import { getConfig } from './config';
import { processStory } from './pipeline';

const seenUrls = new Set<string>();
let pollingInterval: ReturnType<typeof setInterval> | null = null;
let isPolling = false;

const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

// GDELT DOC API - free, no key needed
async function pollGDELT(keywords: string[]): Promise<IngestPayload[]> {
  const query = keywords.map(k => `"${k}"`).join(' OR ');
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&maxrecords=15&timespan=48h&format=json&sort=datedesc`;

  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`GDELT returned ${res.status}`);

  const data = await res.json();
  const cutoff = new Date(Date.now() - FORTY_EIGHT_HOURS_MS);

  return (data.articles || [])
    .filter((a: { seendate: string }) => {
      // GDELT seendate format: "20260308T141500Z" - parse carefully
      try {
        return new Date(a.seendate) >= cutoff;
      } catch {
        return false;
      }
    })
    .map((a: { title: string; domain: string; url: string; seendate: string }) => ({
      headline: a.title,
      source: a.domain || 'GDELT',
      sourceUrl: a.url,
      publishedAt: new Date(a.seendate).toISOString(),
    }));
}

// Google News RSS - free, no key needed
async function pollGoogleNews(keywords: string[]): Promise<IngestPayload[]> {
  const query = keywords.join('+');
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}+when:2d&hl=en-US&gl=US&ceid=US:en`;

  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Google News RSS returned ${res.status}`);

  const xml = await res.text();
  const parser = new XMLParser({ ignoreAttributes: false });
  const parsed = parser.parse(xml);

  const items = parsed?.rss?.channel?.item;
  if (!items) return [];

  const itemArray = Array.isArray(items) ? items : [items];
  const cutoff = new Date(Date.now() - FORTY_EIGHT_HOURS_MS);

  return itemArray
    .filter((item: { pubDate: string }) => {
      try {
        return new Date(item.pubDate) >= cutoff;
      } catch {
        return false;
      }
    })
    .map((item: { title: string; link: string; pubDate: string; source?: string | { '#text': string } }) => {
      // Google News RSS sometimes nests source in an object
      let sourceName = 'Google News';
      if (typeof item.source === 'string') {
        sourceName = item.source;
      } else if (item.source && typeof item.source === 'object' && '#text' in item.source) {
        sourceName = item.source['#text'];
      }

      return {
        headline: item.title,
        source: sourceName,
        sourceUrl: item.link,
        publishedAt: new Date(item.pubDate).toISOString(),
      };
    });
}

async function pollAllSources(): Promise<void> {
  const config = getConfig();
  if (config.newsKeywords.length === 0) return;

  const [gdeltResult, googleResult] = await Promise.allSettled([
    pollGDELT(config.newsKeywords),
    pollGoogleNews(config.newsKeywords),
  ]);

  const allPayloads: { payload: IngestPayload; origin: 'gdelt' | 'google-news' }[] = [];

  if (gdeltResult.status === 'fulfilled') {
    for (const p of gdeltResult.value) {
      allPayloads.push({ payload: p, origin: 'gdelt' });
    }
  } else {
    console.error('GDELT poll failed:', gdeltResult.reason);
  }

  if (googleResult.status === 'fulfilled') {
    for (const p of googleResult.value) {
      allPayloads.push({ payload: p, origin: 'google-news' });
    }
  } else {
    console.error('Google News poll failed:', googleResult.reason);
  }

  // Process new stories only (deduplication by URL)
  for (const { payload, origin } of allPayloads) {
    const key = payload.sourceUrl || payload.headline;
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);

    try {
      await processStory(payload, origin);
    } catch (err) {
      console.error(`Failed to process story from ${origin}:`, err);
    }
  }
}

export function startPolling(): void {
  if (isPolling) return;

  const config = getConfig();
  isPolling = true;

  // Run immediately on start
  pollAllSources().catch(err => console.error('Initial poll failed:', err));

  // Then on interval
  pollingInterval = setInterval(
    () => pollAllSources().catch(err => console.error('Poll cycle failed:', err)),
    config.pollingIntervalSeconds * 1000
  );
}

export function stopPolling(): void {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
  isPolling = false;
}

export function isPollingActive(): boolean {
  return isPolling;
}
