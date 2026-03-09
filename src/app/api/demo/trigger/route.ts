import { NextResponse } from 'next/server';
import { processStory } from '@/lib/pipeline';
import { getRandomScenario, getScenarioByIndex } from '@/lib/demo-scenarios';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    let scenarioIndex: number | undefined;

    // Allow specifying a scenario index for deterministic demos
    try {
      const body = await request.json();
      if (typeof body.scenarioIndex === 'number') {
        scenarioIndex = body.scenarioIndex;
      }
    } catch {
      // No body or invalid JSON is fine - use random scenario
    }

    const scenario = scenarioIndex !== undefined
      ? getScenarioByIndex(scenarioIndex)
      : getRandomScenario();

    const story = await processStory(scenario, 'demo');
    return NextResponse.json(story, { status: 200 });
  } catch (err) {
    console.error('Demo trigger error:', err);
    return NextResponse.json(
      { error: 'Failed to trigger demo story' },
      { status: 500 }
    );
  }
}
