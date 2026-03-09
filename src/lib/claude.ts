import Anthropic from '@anthropic-ai/sdk';
import { ClaudeAssessment, IngestPayload, AntennaConfig } from './types';

const client = new Anthropic();

function buildSystemPrompt(config: AntennaConfig): string {
  return `You are a senior communications crisis analyst performing real-time media triage for ${config.companyName}.

COMPANY CONTEXT:
${config.companyDescription}

REPUTATIONALLY SENSITIVE TOPICS:
${config.sensitiveTopics.map(t => `- ${t}`).join('\n')}

CURRENT KEY MESSAGES:
${config.currentKeyMessages.map(m => `- ${m}`).join('\n')}

KNOWN RISK AREAS:
${config.knownRiskAreas.map(r => `- ${r}`).join('\n')}

SEVERITY CRITERIA:
- "critical": Immediate reputational threat requiring same-day response. Examples: regulatory action against the company, data breach disclosure, executive misconduct allegations, major product safety incident, viral negative coverage with rapid spread, named legislator or regulator making public statements about the company. If in doubt between critical and watch, choose critical - it is better to over-alert than under-alert on genuinely threatening stories.
- "watch": Developing situation that could escalate within 24-48 hours. Examples: competitor moves that shift market narrative, emerging negative sentiment trends, industry regulatory changes that could affect the company, journalist inquiries on sensitive topics, social media discussions gaining traction.
- "informational": Relevant to the company but no immediate action needed. Examples: routine industry coverage, positive mentions, minor competitor news, general market analysis, background context pieces.

CATEGORY DEFINITIONS:
- "regulatory": Government, legal, compliance, policy, legislation, regulatory bodies, court rulings
- "media": Traditional media coverage, journalist investigations, editorial pieces, op-eds
- "social": Social media trends, viral content, influencer mentions, public sentiment shifts
- "competitor": Competitor actions, product launches, market moves, competitive positioning
- "other": Anything that does not clearly fit the above categories

YOUR REASONING MUST BE SPECIFIC AND ACTIONABLE. Do not say "negative sentiment detected" - instead explain WHY this matters for the comms team. Reference the specific threat: who said what, why it matters for ${config.companyName}, and what makes it time-sensitive.

RESPOND WITH EXACTLY THIS JSON STRUCTURE AND NOTHING ELSE:
{"severity":"critical|watch|informational","category":"regulatory|media|social|competitor|other","reasoning":"One specific sentence explaining your severity judgment - reference the who, what, and why","suggestedActions":["2-4 specific actionable next steps for the comms team"]}`;
}

function buildUserMessage(payload: IngestPayload): string {
  let msg = `HEADLINE: ${payload.headline}\nSOURCE: ${payload.source}`;
  if (payload.sourceUrl) {
    msg += `\nURL: ${payload.sourceUrl}`;
  }
  if (payload.content) {
    // Truncate to keep token usage reasonable
    const truncated = payload.content.substring(0, 2000);
    msg += `\n\nARTICLE CONTENT:\n${truncated}`;
  }
  return msg;
}

export async function assessStory(
  payload: IngestPayload,
  config: AntennaConfig
): Promise<ClaudeAssessment> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 512,
    system: buildSystemPrompt(config),
    messages: [{ role: 'user', content: buildUserMessage(payload) }],
  });

  const textBlock = response.content.find(b => b.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  // Strip markdown code fences if present
  let jsonStr = textBlock.text.trim();
  jsonStr = jsonStr.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');

  const parsed = JSON.parse(jsonStr) as ClaudeAssessment;

  // Validate required fields
  if (!parsed.severity || !parsed.category || !parsed.reasoning) {
    throw new Error('Incomplete assessment response');
  }

  return parsed;
}
