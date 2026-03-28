# Rapid-Response Monitor

## What This Is
A standalone portfolio project built for Anthropic's AI Solutions Architect, Communications role. It demonstrates one JD representative project end-to-end: a real-time monitoring system that detects high-priority stories the moment they break, triages them by severity, and alerts the right Comms team members via Slack - with an in-app dashboard as the primary interface.

The live demo defaults to Anthropic as the subject company, but is user-configurable via `/setup`.

## The Workflow This Demonstrates
**Hypothesis to validate during research:** A story breaks at 2pm on a Tuesday - a regulator makes a statement about AI safety, a journalist publishes a critical piece, or a social narrative starts gaining traction. The Comms team finds out not because someone was watching Twitter, but because a Slack alert fires within minutes, with severity already assessed and context already written. They open the in-app dashboard, see the story triaged alongside everything else that came in today, and know immediately whether this needs a holding statement in the next hour or just monitoring overnight.

Before building, research what rapid-response actually looks like inside a tech company comms team. How do they find out about breaking stories today? What makes them feel in control vs. caught off guard? What does "too many alerts" look like, and how do the best tools avoid it? Let the research correct this hypothesis - do not build to it if the research contradicts it.

## JD Alignment

### Representative Project (exact quote this tool addresses):
> "Implement a rapid-response monitoring system with configurable alerts that notifies the right Comms team members the moment a high-priority story breaks."

Every feature should trace back to a phrase in that sentence. If it cannot, cut it or defer to v2.

| Feature built | Maps to JD phrase |
|---------------|-------------------|
| Webhook receiver for incoming story signals | "monitoring system" |
| Claude-assessed severity triage (3 tiers) | "monitoring system" |
| Per-tier Slack routing rules (who gets alerted at each tier) | "configurable alerts" |
| Alert threshold toggle (Critical only vs. Critical + Watch) | "configurable alerts" |
| Named team members mapped to story categories in setup | "the right Comms team members" |
| Real-time in-app dashboard | "the moment a high-priority story breaks" |
| All trigger types: news, social, regulatory, political | "high-priority story" - broad by design |
| Placeholder actions (notify legal, prep spokesperson) | implied by "notifies the right...members" |

### What "configurable alerts" and "right team members" actually means here:
These two phrases are doing specific work in the JD and need to be visibly addressed in the product - not just technically implemented but legible to a reviewer.

**Configurable alerts** = the user controls:
- Which severity tiers trigger a Slack alert (Critical only, or Critical + Watch)
- The format/verbosity of the alert (brief: headline + severity; full: headline + reasoning + suggested actions)
- Quiet hours (no alerts between X and Y time - a real need for global teams)

**The right Comms team members** = story-type routing:
- In `/setup`, the user maps story categories to specific Slack handles or channels. Example: regulatory/policy stories route to `@policy-comms` + `@legal`, journalist investigations route to `@pr-lead`, social narratives route to `@digital-comms`
- Claude's assessment must include a `category` field (regulatory, media, social, competitor, other) so routing logic can fire correctly
- The in-app dashboard should show who was notified per story - not just that an alert fired, but to whom
- For MVP: 3-4 preset categories with editable Slack targets in setup. The routing config should look intentional, not like a form someone threw together

### Secondary JD signals this tool should also demonstrate:
- **"Experience building scalable systems in fast-paced, high-information-volume environments"** - the webhook architecture and real-time triage show this directly; the tool is designed for volume, not just one-off queries
- **"Ability to translate complex communications requirements into technical solutions"** - the severity model (Claude-assessed, not keyword-based) shows judgment about what comms teams actually need vs. what's easy to build
- **"Experience with sentiment analysis, natural language processing, or media intelligence tooling"** - Claude's assessment of each incoming story should surface reasoning, not just a label

## Tech Stack
- **Framework**: Next.js 14 App Router, TypeScript
- **Styling**: Tailwind CSS + CSS custom properties (all color/spacing via `var(--*)`)
- **AI**: Anthropic Claude API (`@anthropic-ai/sdk`). Match model to task: use Sonnet for story severity assessment and reasoning; use Haiku for high-frequency or lightweight calls (e.g. category pre-classification). Check current model strings at https://docs.anthropic.com/en/docs/about-claude/models before hardcoding anything
- **Inbound signals**: Webhook endpoint (`/api/webhook/ingest`) receives story payloads; also supports manual submission via in-app form for demo purposes
- **News polling fallback**: GDELT + Google News RSS as a secondary signal source (same recency rules as Digest - 48hr window, filter at query AND parse level)
- **Slack**: Block Kit alerts to configured channel/user when severity threshold is met
- **Storage**: In-memory store for demo simplicity; if persistence is needed, use Vercel KV (single env var, no infrastructure)
- **Dev server**: port 3003

## Design System
- **Layout**: Card-based, max-width 1100px, clean/professional
- **Radii**: Cards `8px`, inputs `6px`
- **Shadows**: `0 1px 3px rgba(0, 0, 0, 0.08)`
- **CSS custom properties for all theming** - never hardcode colors or use Tailwind color utilities:
  `--bg`, `--surface`, `--border-color`, `--text-primary`, `--text-secondary`, `--accent`, `--accent-light`

### Accent Color Theming
User-selectable on `/setup`, persists via localStorage, applied before first paint to avoid flash. At least 5 presets. Every interactive element (buttons, badges, severity indicators, active states) uses `var(--accent)` - never a hardcoded hex.

### Severity Visual Language
The three tiers need to be immediately readable at a glance - color and label, not just label:
- **Critical**: red-adjacent (not `var(--accent)` - this must always read as urgent regardless of accent color). Use a fixed semantic color token `--severity-critical`
- **Watch**: amber. Fixed token `--severity-watch`
- **Informational**: muted/gray. Fixed token `--severity-info`

These are the only colors in the app that should NOT follow the user's accent choice. Severity is safety-critical UI.

## Architecture
- Server Components by default; `"use client"` only for interactive state
- `export const dynamic = "force-dynamic"` on all pages
- Webhook endpoint must be a POST route that accepts a JSON payload describing a story (url, headline, source, publishedAt, snippet)
- Claude assesses each incoming story against company context - severity is not keyword-based, it is judgment-based. The system prompt must include: company name, what counts as reputationally sensitive, current key messages, and known risk areas
- Structured JSON output from Claude: `{ severity: "critical"|"watch"|"informational", category: "regulatory"|"media"|"social"|"competitor"|"other", reasoning: string, suggestedActions: string[] }`
- Routing logic reads `category` from Claude's output, looks up the matching Slack target from setup config, and fires the alert to that target - not a single global channel
- Alert format (brief vs. full) and quiet hours are also read from setup config before firing
- Strip markdown fences before `JSON.parse()`
- Slack alert fires automatically based on configured tier threshold; dashboard shows who was notified per story

## Pages and Routes
- `/` - Live dashboard: incoming stories triaged by severity, newest first, filterable
- `/setup` - Company name, key messages, risk areas, story-category-to-Slack-target routing config (4 preset categories: regulatory, media, social, competitor - each with an editable Slack handle or channel), alert tier threshold (critical only vs. critical + watch), alert format (brief vs. full), quiet hours
- `/api/webhook/ingest` - POST endpoint; receives story, runs Claude assessment, stores result, fires Slack if threshold met
- `/api/stories` - GET current story list for dashboard polling
- `/api/demo/trigger` - POST a simulated story for demo purposes (so a reviewer can see the system work without a real webhook)

## Core UX Rules
- **Dashboard is the primary surface.** Not a settings page, not a log. The moment you open the app, you see the current state of the world as the Comms team sees it
- **Stories auto-appear.** No refresh button needed - the dashboard polls `/api/stories` on an interval (every 30s is fine for demo). New stories animate in
- **Severity is the organizing principle.** Critical stories pin to the top regardless of arrival time. Within each tier, newest first
- **Each story card shows**: headline, source, published timestamp with timezone, severity badge, category tag, Claude's one-sentence reasoning, who was notified (e.g. "@policy-comms, @legal"), and placeholder action buttons (grayed out with "coming soon" tooltip)
- **Last checked timestamp** with timezone on the dashboard header - same rule as Digest
- **Demo trigger button** is prominent and clearly labeled as a demo - it should let a portfolio reviewer fire a simulated "Critical" story and watch the system respond in real time, including the Slack alert if configured
- **Slack alert format**: Block Kit with headline, source, severity badge, Claude's reasoning, and a "View in Dashboard" button linking back to the app
- ARIA semantics on all interactive elements; `role="alert"` on new Critical stories appearing

## What "Opinionated" Means Here
The difference between this and a keyword alert system (which every PR tool already has) is that Claude is doing the judgment call. Make that legible:
- Every story card must show Claude's reasoning, not just the severity label. "Critical because this Reuters piece quotes a senator calling for Anthropic to be regulated - first time a named legislator has gone on record" is useful. "High negative sentiment detected" is not
- The severity model has three tiers but Claude decides - the user does not configure keywords or thresholds for what counts as Critical. That is the entire point. Surface this in the UI copy ("AI-assessed severity") so a reviewer understands what they're looking at
- Placeholder actions (notify legal, prep spokesperson, draft holding statement) should look real and feel considered - not just grayed-out buttons. Tooltip should say something like "Response workflow coming in v2" not just "disabled"

## News Recency - Same Rules as Digest
When using GDELT/Google News as a fallback signal source:
- 48-hour window only, enforced at query AND parse level
- Every story card shows `publishedAt` with timezone
- No silent fallback to older articles if nothing recent is found - say so explicitly

## Conventions
- No em-dashes in code or content. Hyphens or colons
- CSS custom properties for all colors except the three fixed severity tokens
- Keep component count low - the dashboard is one well-structured page, not a component library
- Comments explain *why*, not *what*
- Never leave placeholder actions looking broken - if it's not built, make it look intentionally deferred

## Deploy
- **Target**: Vercel, separate project from Digest
- **Command**: `npx vercel --prod --yes` then manually set alias
- **Env vars needed**: `ANTHROPIC_API_KEY`, `SLACK_WEBHOOK_URL` (optional), `COMPANY_NAME` (default: Anthropic)

## Research Before Building
Before writing any component, answer these questions based on real research:
1. How do comms teams at tech companies actually find out about breaking stories today? (Twitter/X, Google Alerts, Meltwater, a junior team member?) What is the gap this tool fills?
2. What makes a rapid-response tool generate alert fatigue vs. genuine signal? How do the best tools (Meltwater, Crisp, Signal AI) solve this?
3. What does a comms team actually need in the first 15 minutes after a story breaks? Talking points? Legal clearance? Executive briefing? What does "notified" actually enable?
4. What trigger types matter most at an AI company specifically - regulatory statements, journalist investigations, social narratives, competitor announcements? Are they weighted differently?

Use those answers to make opinionated decisions about Claude's assessment prompt, the severity tier definitions, and what the dashboard surfaces first.
