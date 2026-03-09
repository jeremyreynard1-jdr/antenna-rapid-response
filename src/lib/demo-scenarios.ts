import { IngestPayload } from './types';

// Realistic demo stories spanning all severity levels and categories.
// These reference Anthropic by default but the Claude assessment prompt
// will contextualize them against whatever company is configured.
export const DEMO_SCENARIOS: IngestPayload[] = [
  {
    headline: 'Senator Warren calls for immediate investigation into Anthropic safety testing practices',
    source: 'Reuters',
    sourceUrl: 'https://example.com/reuters-warren-anthropic',
    content: 'Senator Elizabeth Warren has written a formal letter to the FTC requesting an investigation into Anthropic\'s internal safety testing procedures, citing concerns raised by former employees about the adequacy of pre-deployment evaluations for frontier AI models. The letter references specific incidents where model outputs allegedly contradicted published safety benchmarks.',
  },
  {
    headline: 'Wall Street Journal investigation reveals Anthropic internal documents showing safety concerns were deprioritized ahead of Claude launch',
    source: 'Wall Street Journal',
    sourceUrl: 'https://example.com/wsj-anthropic-investigation',
    content: 'An investigation by the Wall Street Journal, based on internal Slack messages and documents provided by a former employee, alleges that Anthropic leadership accelerated the Claude model release timeline despite unresolved safety flags from the alignment research team. The company disputes the characterization of the documents.',
  },
  {
    headline: 'EU AI Act enforcement body announces first formal compliance inquiry targeting US AI labs including Anthropic',
    source: 'Financial Times',
    sourceUrl: 'https://example.com/ft-eu-ai-act-inquiry',
    content: 'The European AI Office has notified three US-based AI companies, including Anthropic, that they are subject to formal compliance inquiries under the EU AI Act. The inquiries will examine whether frontier model deployments meet the Act\'s requirements for systematic risk assessment and transparency reporting.',
  },
  {
    headline: 'OpenAI announces enterprise safety certification program, positioning itself as "the responsible choice for regulated industries"',
    source: 'TechCrunch',
    sourceUrl: 'https://example.com/techcrunch-openai-safety-cert',
    content: 'OpenAI has launched a new enterprise safety certification program that includes third-party audits, compliance documentation, and guaranteed response times for safety incidents. The program is explicitly positioned against competitors who "talk about safety but don\'t offer verifiable commitments," in a clear reference to the broader AI safety debate.',
  },
  {
    headline: 'Viral Twitter thread from former Anthropic researcher details "fundamental gaps" in Constitutional AI approach',
    source: 'Twitter/X',
    sourceUrl: 'https://example.com/twitter-former-researcher',
    content: 'A thread by a former Anthropic alignment researcher has gone viral with over 200K views in 4 hours. The thread claims that Constitutional AI has "fundamental theoretical limitations that the company is aware of but downplays in public communications." Multiple AI researchers and journalists are engaging with and amplifying the thread.',
  },
  {
    headline: 'Anthropic partners with Mayo Clinic on clinical AI safety research program',
    source: 'STAT News',
    sourceUrl: 'https://example.com/stat-anthropic-mayo',
    content: 'Anthropic has announced a multi-year research collaboration with Mayo Clinic to develop safety frameworks for AI systems in clinical settings. The partnership will focus on establishing evaluation standards for medical AI applications and creating shared safety benchmarks for the healthcare industry.',
  },
  {
    headline: 'Gartner report positions Anthropic as leader in enterprise AI adoption, citing safety differentiation',
    source: 'Gartner',
    sourceUrl: 'https://example.com/gartner-ai-leaders',
    content: 'Gartner\'s latest Magic Quadrant for Enterprise AI Platforms places Anthropic in the Leaders quadrant for the first time, specifically citing the company\'s safety-first approach as a competitive advantage in regulated industries. The report notes that enterprises in healthcare, finance, and government increasingly prefer vendors with demonstrable safety commitments.',
  },
  {
    headline: 'Reddit thread gains traction alleging Claude produced harmful medical advice in production use case',
    source: 'Reddit',
    sourceUrl: 'https://example.com/reddit-claude-medical',
    content: 'A Reddit post in r/artificial claiming that Claude provided dangerously incorrect medical dosage information has received 3,000 upvotes and 500+ comments in 6 hours. The post includes screenshots. Several health technology journalists have been seen engaging with the thread and requesting additional details from the original poster.',
  },
];

export function getRandomScenario(): IngestPayload {
  const index = Math.floor(Math.random() * DEMO_SCENARIOS.length);
  return { ...DEMO_SCENARIOS[index] };
}

export function getScenarioByIndex(index: number): IngestPayload {
  const safeIndex = index % DEMO_SCENARIOS.length;
  return { ...DEMO_SCENARIOS[safeIndex] };
}
