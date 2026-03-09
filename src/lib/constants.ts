import { AntennaConfig, Severity, Category } from './types';

export const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 0,
  watch: 1,
  informational: 2,
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: 'Critical',
  watch: 'Watch',
  informational: 'Informational',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  regulatory: 'Regulatory',
  media: 'Media',
  social: 'Social',
  competitor: 'Competitor',
  other: 'Other',
};

export const ACCENT_PRESETS: { name: string; accent: string; accentLight: string }[] = [
  { name: 'Deep Blue', accent: '#2563eb', accentLight: '#dbeafe' },
  { name: 'Teal', accent: '#0d9488', accentLight: '#ccfbf1' },
  { name: 'Indigo', accent: '#4f46e5', accentLight: '#e0e7ff' },
  { name: 'Forest', accent: '#15803d', accentLight: '#dcfce7' },
  { name: 'Slate', accent: '#475569', accentLight: '#f1f5f9' },
  { name: 'Burnt Orange', accent: '#c2410c', accentLight: '#fff7ed' },
];

export const DEFAULT_CONFIG: AntennaConfig = {
  companyName: 'Anthropic',
  companyDescription: 'An AI safety company that builds reliable, interpretable, and steerable AI systems. Maker of Claude, a family of large language models.',
  sensitiveTopics: [
    'AI safety incidents or model failures',
    'Regulatory actions or government investigations',
    'Employee departures or internal disagreements',
    'Data privacy or security breaches',
    'Military or defense use of AI',
    'Comparisons to competitor safety practices',
  ],
  currentKeyMessages: [
    'Constitutional AI as a differentiated safety approach',
    'Responsible scaling policy and frontier model safety',
    'Claude as a helpful, harmless, and honest assistant',
    'Commitment to AI safety research and transparency',
  ],
  knownRiskAreas: [
    'Responsible scaling commitments under scrutiny',
    'AI regulation and compliance (EU AI Act, US executive orders)',
    'Competitive positioning vs. OpenAI, Google DeepMind, xAI',
    'Employee retention and talent competition',
    'Government and enterprise contract decisions',
  ],
  slackChannels: {
    critical: '',
    watch: '',
    informational: '',
  },
  categoryRouting: {
    regulatory: '@policy-comms',
    media: '@pr-lead',
    social: '@social-team',
    competitor: '@competitive-intel',
  },
  alertThresholds: {
    critical: true,
    watch: true,
    informational: false,
  },
  alertFormat: 'full',
  quietHours: {
    enabled: false,
    start: '22:00',
    end: '07:00',
    timezone: 'America/New_York',
  },
  pollingIntervalSeconds: 300,
  dashboardRefreshSeconds: 30,
  accentColor: '#2563eb',
  newsKeywords: ['Anthropic', 'Claude AI', 'AI safety'],
};
