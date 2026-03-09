'use client';

import { useState, useEffect } from 'react';
import { AntennaConfig } from '@/lib/types';
import { DEFAULT_CONFIG, ACCENT_PRESETS } from '@/lib/constants';

const STORAGE_KEY = 'antenna-config';

function loadConfig(): AntennaConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
  } catch {}
  return { ...DEFAULT_CONFIG };
}

function saveConfigLocal(config: AntennaConfig) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    // Persist accent color separately for the flash-prevention script in layout
    localStorage.setItem('antenna-accent', config.accentColor);
    const preset = ACCENT_PRESETS.find(p => p.accent === config.accentColor);
    if (preset) {
      localStorage.setItem('antenna-accent-light', preset.accentLight);
    }
  } catch {}
}

function applyAccent(accent: string) {
  const preset = ACCENT_PRESETS.find(p => p.accent === accent);
  document.documentElement.style.setProperty('--accent', accent);
  if (preset) {
    document.documentElement.style.setProperty('--accent-light', preset.accentLight);
  }
}

// Section wrapper with collapsible behavior
function Section({
  title,
  description,
  children,
  defaultOpen = true,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} style={{ marginBottom: 'var(--space-lg)' }}>
      <summary
        style={{
          fontSize: '1rem',
          fontWeight: 600,
          color: 'var(--text-primary)',
          cursor: 'pointer',
          userSelect: 'none',
          padding: 'var(--space-md) 0',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        {title}
      </summary>
      {description && (
        <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', margin: 'var(--space-sm) 0 0' }}>
          {description}
        </p>
      )}
      <div style={{ padding: 'var(--space-md) 0' }}>{children}</div>
    </details>
  );
}

// Form field wrapper
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 'var(--space-md)' }}>
      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '4px' }}>
        {label}
      </label>
      {hint && (
        <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
          {hint}
        </span>
      )}
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  fontSize: '0.85rem',
  borderRadius: 'var(--radius-input)',
  border: '1px solid var(--border-color)',
  background: 'var(--surface)',
  color: 'var(--text-primary)',
  fontFamily: 'inherit',
};

const textareaStyle: React.CSSProperties = {
  ...inputStyle,
  minHeight: '80px',
  resize: 'vertical' as const,
};

export default function SetupForm() {
  const [config, setConfig] = useState<AntennaConfig>(DEFAULT_CONFIG);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load config from localStorage on mount
  useEffect(() => {
    setConfig(loadConfig());
    setLoaded(true);
  }, []);

  function updateField<K extends keyof AntennaConfig>(key: K, value: AntennaConfig[K]) {
    setConfig(prev => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      // Save to localStorage
      saveConfigLocal(config);

      // Sync to server
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        setToast('Configuration saved');
        setTimeout(() => setToast(null), 3000);
      } else {
        setToast('Failed to save');
        setTimeout(() => setToast(null), 3000);
      }
    } catch {
      setToast('Network error');
      setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) return null;

  return (
    <div>
      {/* Section 1: Company Profile */}
      <Section title="Company Profile" description="Context for Claude's assessment of incoming stories">
        <Field label="Company Name">
          <input
            style={inputStyle}
            value={config.companyName}
            onChange={e => updateField('companyName', e.target.value)}
          />
        </Field>
        <Field label="Company Description" hint="What does the company do? Claude uses this for context">
          <textarea
            style={textareaStyle}
            value={config.companyDescription}
            onChange={e => updateField('companyDescription', e.target.value)}
          />
        </Field>
        <Field label="Sensitive Topics" hint="One per line - topics that are reputationally sensitive">
          <textarea
            style={textareaStyle}
            value={config.sensitiveTopics.join('\n')}
            onChange={e => updateField('sensitiveTopics', e.target.value.split('\n').filter(Boolean))}
          />
        </Field>
        <Field label="Current Key Messages" hint="One per line - active messaging and talking points">
          <textarea
            style={textareaStyle}
            value={config.currentKeyMessages.join('\n')}
            onChange={e => updateField('currentKeyMessages', e.target.value.split('\n').filter(Boolean))}
          />
        </Field>
        <Field label="Known Risk Areas" hint="One per line - ongoing risk areas to watch">
          <textarea
            style={textareaStyle}
            value={config.knownRiskAreas.join('\n')}
            onChange={e => updateField('knownRiskAreas', e.target.value.split('\n').filter(Boolean))}
          />
        </Field>
      </Section>

      {/* Section 2: News Monitoring */}
      <Section title="News Monitoring" description="Keywords and polling settings for GDELT and Google News">
        <Field label="Monitor Keywords" hint="One per line - used to search GDELT and Google News RSS">
          <textarea
            style={{ ...textareaStyle, minHeight: '60px' }}
            value={config.newsKeywords.join('\n')}
            onChange={e => updateField('newsKeywords', e.target.value.split('\n').filter(Boolean))}
          />
        </Field>
        <div style={{ display: 'flex', gap: 'var(--space-lg)', flexWrap: 'wrap' }}>
          <Field label="News Polling Interval">
            <select
              style={inputStyle}
              value={config.pollingIntervalSeconds}
              onChange={e => updateField('pollingIntervalSeconds', Number(e.target.value))}
            >
              <option value={60}>1 minute</option>
              <option value={120}>2 minutes</option>
              <option value={300}>5 minutes</option>
              <option value={600}>10 minutes</option>
              <option value={900}>15 minutes</option>
            </select>
          </Field>
          <Field label="Dashboard Refresh">
            <select
              style={inputStyle}
              value={config.dashboardRefreshSeconds}
              onChange={e => updateField('dashboardRefreshSeconds', Number(e.target.value))}
            >
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>60 seconds</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* Section 3: Slack Channels */}
      <Section title="Slack Channels" description="Separate webhook URLs for each severity tier">
        <Field label="alerts-1-critical" hint="Webhook URL for critical severity alerts">
          <input
            style={inputStyle}
            placeholder="https://hooks.slack.com/services/..."
            value={config.slackChannels.critical}
            onChange={e =>
              updateField('slackChannels', { ...config.slackChannels, critical: e.target.value })
            }
          />
        </Field>
        <Field label="alerts-2-watch" hint="Webhook URL for watch severity alerts">
          <input
            style={inputStyle}
            placeholder="https://hooks.slack.com/services/..."
            value={config.slackChannels.watch}
            onChange={e =>
              updateField('slackChannels', { ...config.slackChannels, watch: e.target.value })
            }
          />
        </Field>
        <Field label="alerts-3-info" hint="Webhook URL for informational alerts">
          <input
            style={inputStyle}
            placeholder="https://hooks.slack.com/services/..."
            value={config.slackChannels.informational}
            onChange={e =>
              updateField('slackChannels', { ...config.slackChannels, informational: e.target.value })
            }
          />
        </Field>
      </Section>

      {/* Section 4: Category Routing */}
      <Section title="Category Routing" description="Tag specific Slack handles when a story matches a category">
        {(['regulatory', 'media', 'social', 'competitor'] as const).map(cat => (
          <Field key={cat} label={cat.charAt(0).toUpperCase() + cat.slice(1)} hint={`Slack handle for ${cat} stories`}>
            <input
              style={inputStyle}
              placeholder="@handle or #channel"
              value={config.categoryRouting[cat]}
              onChange={e =>
                updateField('categoryRouting', { ...config.categoryRouting, [cat]: e.target.value })
              }
            />
          </Field>
        ))}
      </Section>

      {/* Section 5: Alert Settings */}
      <Section title="Alert Settings" description="Control which severity tiers fire alerts and how">
        <Field label="Alert Thresholds" hint="Which severity tiers should send Slack alerts?">
          <div style={{ display: 'flex', gap: 'var(--space-lg)', marginTop: '4px' }}>
            {(['critical', 'watch', 'informational'] as const).map(sev => (
              <label
                key={sev}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.85rem',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={config.alertThresholds[sev]}
                  onChange={e =>
                    updateField('alertThresholds', {
                      ...config.alertThresholds,
                      [sev]: e.target.checked,
                    })
                  }
                  style={{ accentColor: 'var(--accent)' }}
                />
                {sev.charAt(0).toUpperCase() + sev.slice(1)}
              </label>
            ))}
          </div>
        </Field>

        <Field label="Alert Format">
          <div style={{ display: 'flex', gap: 'var(--space-lg)', marginTop: '4px' }}>
            {(['brief', 'full'] as const).map(fmt => (
              <label
                key={fmt}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.85rem',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="radio"
                  name="alertFormat"
                  checked={config.alertFormat === fmt}
                  onChange={() => updateField('alertFormat', fmt)}
                  style={{ accentColor: 'var(--accent)' }}
                />
                {fmt === 'brief' ? 'Brief (headline + severity)' : 'Full (headline + reasoning + actions)'}
              </label>
            ))}
          </div>
        </Field>

        <Field label="Quiet Hours" hint="Suppress alerts during off-hours">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flexWrap: 'wrap', marginTop: '4px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={config.quietHours.enabled}
                onChange={e =>
                  updateField('quietHours', { ...config.quietHours, enabled: e.target.checked })
                }
                style={{ accentColor: 'var(--accent)' }}
              />
              Enabled
            </label>
            {config.quietHours.enabled && (
              <>
                <input
                  type="time"
                  style={{ ...inputStyle, width: 'auto' }}
                  value={config.quietHours.start}
                  onChange={e =>
                    updateField('quietHours', { ...config.quietHours, start: e.target.value })
                  }
                />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>to</span>
                <input
                  type="time"
                  style={{ ...inputStyle, width: 'auto' }}
                  value={config.quietHours.end}
                  onChange={e =>
                    updateField('quietHours', { ...config.quietHours, end: e.target.value })
                  }
                />
                <select
                  style={{ ...inputStyle, width: 'auto' }}
                  value={config.quietHours.timezone}
                  onChange={e =>
                    updateField('quietHours', { ...config.quietHours, timezone: e.target.value })
                  }
                >
                  <option value="America/New_York">Eastern</option>
                  <option value="America/Chicago">Central</option>
                  <option value="America/Denver">Mountain</option>
                  <option value="America/Los_Angeles">Pacific</option>
                  <option value="Europe/London">London</option>
                  <option value="Europe/Berlin">Berlin</option>
                  <option value="Asia/Tokyo">Tokyo</option>
                  <option value="UTC">UTC</option>
                </select>
              </>
            )}
          </div>
        </Field>
      </Section>

      {/* Section 6: Appearance */}
      <Section title="Appearance" description="Accent color used across buttons, badges, and interactive elements">
        <Field label="Accent Color">
          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginTop: '4px' }}>
            {ACCENT_PRESETS.map(preset => (
              <button
                key={preset.accent}
                onClick={() => {
                  updateField('accentColor', preset.accent);
                  applyAccent(preset.accent);
                }}
                aria-label={`Select ${preset.name} accent color`}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-input)',
                  background: preset.accent,
                  border: config.accentColor === preset.accent
                    ? '3px solid var(--text-primary)'
                    : '2px solid var(--border-color)',
                  cursor: 'pointer',
                  transition: 'border 0.12s ease',
                  position: 'relative',
                }}
                title={preset.name}
              />
            ))}
          </div>
        </Field>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', margin: 0 }}>
          Severity colors (red, amber, gray) are fixed and do not change with the accent
        </p>
      </Section>

      {/* Save button */}
      <div
        style={{
          position: 'sticky',
          bottom: 0,
          background: 'var(--bg)',
          padding: 'var(--space-md) 0',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 'var(--space-md)',
        }}
      >
        {toast && (
          <span
            className="toast-enter"
            style={{
              fontSize: '0.8rem',
              color: 'var(--accent)',
              fontWeight: 500,
            }}
          >
            {toast}
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            padding: '10px 28px',
            borderRadius: 'var(--radius-input)',
            border: 'none',
            background: 'var(--accent)',
            color: '#ffffff',
            cursor: saving ? 'wait' : 'pointer',
            opacity: saving ? 0.7 : 1,
            transition: 'opacity 0.15s ease',
          }}
        >
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>
    </div>
  );
}
