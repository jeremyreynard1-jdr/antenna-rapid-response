export type Severity = 'critical' | 'watch' | 'informational';
export type Category = 'regulatory' | 'media' | 'social' | 'competitor' | 'other';
export type AlertFormat = 'brief' | 'full';

export interface Story {
  id: string;
  headline: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  receivedAt: string;
  severity: Severity;
  category: Category;
  reasoning: string;
  suggestedActions: string[];
  notifiedChannels: string[];
  notifiedHandles: string[];
  origin: 'webhook' | 'gdelt' | 'google-news' | 'demo';
  raw?: string;
}

export interface ClaudeAssessment {
  severity: Severity;
  category: Category;
  reasoning: string;
  suggestedActions: string[];
}

export interface IngestPayload {
  headline: string;
  source: string;
  sourceUrl?: string;
  publishedAt?: string;
  content?: string;
}

export interface SlackChannelConfig {
  critical: string;
  watch: string;
  informational: string;
}

export interface CategoryRouting {
  regulatory: string;
  media: string;
  social: string;
  competitor: string;
}

export interface QuietHours {
  enabled: boolean;
  start: string;
  end: string;
  timezone: string;
}

export interface AntennaConfig {
  companyName: string;
  companyDescription: string;
  sensitiveTopics: string[];
  currentKeyMessages: string[];
  knownRiskAreas: string[];
  slackChannels: SlackChannelConfig;
  categoryRouting: CategoryRouting;
  alertThresholds: {
    critical: boolean;
    watch: boolean;
    informational: boolean;
  };
  alertFormat: AlertFormat;
  quietHours: QuietHours;
  pollingIntervalSeconds: number;
  dashboardRefreshSeconds: number;
  accentColor: string;
  newsKeywords: string[];
}

export interface DashboardFilters {
  severity: Severity | 'all';
  category: Category | 'all';
}
