import { nanoid } from 'nanoid';
import { Story, IngestPayload, ClaudeAssessment } from './types';
import { storyStore } from './store';
import { getConfig } from './config';
import { assessStory } from './claude';
import { sendSlackAlert } from './slack';

export async function processStory(
  payload: IngestPayload,
  origin: Story['origin']
): Promise<Story> {
  const config = getConfig();
  const id = nanoid(12);
  const now = new Date().toISOString();

  // Claude assessment with graceful degradation
  let assessment: ClaudeAssessment;
  try {
    assessment = await assessStory(payload, config);
  } catch (err) {
    console.error('Claude assessment failed:', err);
    assessment = {
      severity: 'watch',
      category: 'other',
      reasoning: 'Assessment unavailable - AI service error. Review this story manually.',
      suggestedActions: ['Review the source directly', 'Assess severity manually based on headline and source'],
    };
  }

  const story: Story = {
    id,
    headline: payload.headline,
    source: payload.source,
    sourceUrl: payload.sourceUrl || '',
    publishedAt: payload.publishedAt || now,
    receivedAt: now,
    severity: assessment.severity,
    category: assessment.category,
    reasoning: assessment.reasoning,
    suggestedActions: assessment.suggestedActions || [],
    notifiedChannels: [],
    notifiedHandles: [],
    origin,
    raw: payload.content,
  };

  // Fire Slack alert based on config
  try {
    const slackResult = await sendSlackAlert(story, config);
    story.notifiedChannels = slackResult.channels;
    story.notifiedHandles = slackResult.handles;
  } catch (err) {
    console.error('Slack alert failed:', err);
  }

  // Store after Slack so notification data is captured
  storyStore.add(story);

  return story;
}
