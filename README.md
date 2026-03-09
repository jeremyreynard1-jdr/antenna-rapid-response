# Antenna - Rapid Response Monitor

AI-powered real-time story monitoring and triage for communications teams. Detects high-priority stories the moment they break, assesses severity using Claude AI (not keyword matching), and alerts the right team members via Slack.

## What It Does

1. **Receives stories** via webhook, GDELT, or Google News RSS polling
2. **Claude AI assesses each story** - severity (Critical/Watch/Informational), category (Regulatory/Media/Social/Competitor), reasoning, and suggested actions
3. **Routes alerts to Slack** - separate channels per severity tier, with category-specific handles tagged
4. **Dashboard shows everything** - stories sorted by severity, filterable, with Claude's reasoning visible on every card

## Quick Start

```bash
# Install dependencies
npm install

# Add your Anthropic API key
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Start dev server
npm run dev
```

Then open [http://localhost:3003](http://localhost:3003).

Click **Trigger Demo Story** on the dashboard to fire a simulated story through the full pipeline.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key from [console.anthropic.com](https://console.anthropic.com/) |
| `PORT` | No | Dev server port (defaults to 3003) |

Slack webhook URLs are configured in the app via `/setup`, not in .env.

## Architecture

- **Next.js 14** App Router with TypeScript
- **Claude Sonnet** (`claude-sonnet-4-20250514`) for story assessment
- **In-memory store** - stories persist within a server process but reset on deploy
- **Slack Block Kit** alerts via incoming webhooks
- **GDELT + Google News RSS** as secondary signal sources (48hr recency window)

## Pages

| Route | Description |
|-------|-------------|
| `/` | Live dashboard - stories triaged by severity, newest first, filterable |
| `/setup` | Company context, Slack routing, alert settings, accent color |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/webhook/ingest` | POST | Receive a story payload, run Claude assessment, fire alerts |
| `/api/stories` | GET | Current story list for dashboard polling |
| `/api/demo/trigger` | POST | Fire a simulated story through the full pipeline |
| `/api/config` | GET/POST | Read or update server-side config |
| `/api/polling` | GET/POST | Check or control news source polling |

### Webhook Payload Format

```json
{
  "headline": "Story headline",
  "source": "Reuters",
  "sourceUrl": "https://...",
  "publishedAt": "2026-03-08T14:00:00Z",
  "content": "Optional article body for richer assessment"
}
```

## Slack Routing

Stories route to three separate Slack channels by severity:

- `alerts-1-critical` - immediate reputational threats
- `alerts-2-watch` - developing situations that could escalate
- `alerts-3-info` - relevant but no immediate action needed

Within each alert, category-specific handles are tagged (e.g. `@policy-comms` for regulatory stories). Both channel webhooks and category handles are configurable in `/setup`.

## Deploy

```bash
npx vercel --prod --yes
```

Set `ANTHROPIC_API_KEY` in Vercel environment variables.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + CSS custom properties
- Anthropic Claude API
- Slack Block Kit (incoming webhooks)
- GDELT + Google News RSS
