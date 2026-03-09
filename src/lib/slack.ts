import { Story, AntennaConfig, Severity, CategoryRouting } from './types';

interface SlackResult {
  channels: string[];
  handles: string[];
}

const SEVERITY_EMOJI: Record<Severity, string> = {
  critical: ':red_circle:',
  watch: ':large_yellow_circle:',
  informational: ':white_circle:',
};

const SEVERITY_HEADER: Record<Severity, string> = {
  critical: 'CRITICAL ALERT',
  watch: 'WATCH',
  informational: 'FYI',
};

const CHANNEL_NAMES: Record<Severity, string> = {
  critical: 'alerts-1-critical',
  watch: 'alerts-2-watch',
  informational: 'alerts-3-info',
};

function isQuietHours(config: AntennaConfig['quietHours']): boolean {
  if (!config.enabled) return false;

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: config.timezone,
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    });

    const parts = formatter.formatToParts(new Date());
    const hour = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
    const minute = parseInt(parts.find(p => p.type === 'minute')?.value || '0');
    const currentMinutes = hour * 60 + minute;

    const [startH, startM] = config.start.split(':').map(Number);
    const [endH, endM] = config.end.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    // Handle overnight quiet hours (e.g. 22:00 - 07:00)
    if (startMinutes > endMinutes) {
      return currentMinutes >= startMinutes || currentMinutes < endMinutes;
    }
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  } catch {
    return false;
  }
}

function buildSlackBlocks(story: Story, handle: string | null, format: 'brief' | 'full'): object[] {
  const emoji = SEVERITY_EMOJI[story.severity];
  const header = SEVERITY_HEADER[story.severity];

  const blocks: object[] = [
    {
      type: 'header',
      text: { type: 'plain_text', text: `${emoji} ${header}`, emoji: true },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: story.sourceUrl
          ? `*<${story.sourceUrl}|${story.headline}>*\nSource: ${story.source} | Category: ${story.category.charAt(0).toUpperCase() + story.category.slice(1)}`
          : `*${story.headline}*\nSource: ${story.source} | Category: ${story.category.charAt(0).toUpperCase() + story.category.slice(1)}`,
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Why this matters:* ${story.reasoning}${handle ? `\n\n${handle}` : ''}`,
      },
    },
  ];

  // Full format includes suggested actions
  if (format === 'full' && story.suggestedActions.length > 0) {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*Suggested actions:*\n${story.suggestedActions.map((a, i) => `${i + 1}. ${a}`).join('\n')}`,
      },
    });
  }

  // Timestamp footer
  const time = new Date(story.receivedAt).toLocaleString('en-US', {
    timeZone: 'America/New_York',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  });

  blocks.push({
    type: 'context',
    elements: [{ type: 'mrkdwn', text: `Detected by Antenna | ${time}` }],
  });

  return blocks;
}

export async function sendSlackAlert(
  story: Story,
  config: AntennaConfig
): Promise<SlackResult> {
  const result: SlackResult = { channels: [], handles: [] };

  // Check if this severity tier has alerts enabled
  if (!config.alertThresholds[story.severity]) {
    return result;
  }

  // Check quiet hours
  if (isQuietHours(config.quietHours)) {
    return result;
  }

  // Get webhook URL for this severity tier
  const webhookUrl = config.slackChannels[story.severity];
  if (!webhookUrl) return result;

  // Get category routing handle (only for known routed categories, not 'other')
  const routedCategories = ['regulatory', 'media', 'social', 'competitor'] as const;
  const handle = routedCategories.includes(story.category as typeof routedCategories[number])
    ? config.categoryRouting[story.category as keyof CategoryRouting] || null
    : null;
  if (handle) result.handles.push(handle);

  // Build Block Kit message
  const blocks = buildSlackBlocks(story, handle, config.alertFormat);

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks }),
    });

    if (res.ok) {
      result.channels.push(CHANNEL_NAMES[story.severity]);
    } else {
      console.error(`Slack webhook returned ${res.status} for ${story.severity}`);
    }
  } catch (err) {
    console.error(`Slack alert failed for ${story.severity}:`, err);
  }

  return result;
}
