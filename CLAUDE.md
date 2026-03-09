# Antenna Rapid Response Monitor

## What It Does
Real-time monitoring system that detects high-priority stories, triages them by severity using Claude AI, and alerts the right Comms team members via Slack. Dashboard is the primary interface.

## Tech Stack
- Next.js 14 App Router, TypeScript
- Tailwind CSS + CSS custom properties (all colors via `var(--*)`)
- Anthropic Claude API (`claude-sonnet-4-20250514`) for story assessment
- Slack Block Kit alerts to 3 severity-based channels
- In-memory store (no database)
- GDELT + Google News RSS for news polling
- Dev server: port 3003

## Architecture
- Server Components by default; `"use client"` only for interactive state
- `export const dynamic = "force-dynamic"` on all pages
- In-memory singleton store (`src/lib/store.ts`)
- Shared pipeline (`src/lib/pipeline.ts`) used by webhook, demo trigger, and news poller
- Config stored in module variable (server) + localStorage (client)

## Design System
- CSS custom properties for all theming: `--bg`, `--surface`, `--accent`, etc.
- Severity colors are FIXED: `--severity-critical` (red), `--severity-watch` (amber), `--severity-info` (gray)
- Font: IBM Plex Sans
- Card radii: 8px, input radii: 6px
- No em-dashes in code or content - use hyphens or colons

## Key Patterns
- Severity is judgment-based (Claude decides), not keyword-based
- 3 Slack channels by severity: alerts-1-critical, alerts-2-watch, alerts-3-info
- Category routing layers on top: regulatory, media, social, competitor each map to Slack handles
- 48-hour recency window for news polling, enforced at query AND parse level
- Strip markdown fences before JSON.parse() on Claude responses
