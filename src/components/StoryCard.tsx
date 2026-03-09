import { Story } from '@/lib/types';
import SeverityBadge from './SeverityBadge';
import CategoryTag from './CategoryTag';

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

function formatTimestamp(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  });
}

export default function StoryCard({ story, isNew }: { story: Story; isNew?: boolean }) {
  const severityBarClass = `severity-bar-${story.severity}`;

  return (
    <article
      className={`${severityBarClass}${isNew ? ' story-enter' : ''}`}
      role={story.severity === 'critical' && isNew ? 'alert' : undefined}
      aria-label={`${story.severity} story: ${story.headline}`}
      style={{
        background: 'var(--surface)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-card)',
        padding: 'var(--space-lg)',
        paddingLeft: 'calc(var(--space-lg) + 4px)',
        transition: 'box-shadow 0.15s ease',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-card-hover)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-card)';
      }}
    >
      {/* Headline */}
      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, lineHeight: 1.4 }}>
        {story.sourceUrl ? (
          <a
            href={story.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--text-primary)', textDecoration: 'none' }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)';
            }}
          >
            {story.headline}
          </a>
        ) : (
          story.headline
        )}
      </h3>

      {/* Meta line */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
          marginTop: 'var(--space-sm)',
          fontSize: '0.8rem',
          color: 'var(--text-secondary)',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 500 }}>{story.source}</span>
        <span style={{ color: 'var(--text-tertiary)' }}>·</span>
        <span title={formatTimestamp(story.receivedAt)}>
          {timeAgo(story.receivedAt)}
        </span>
        <span style={{ color: 'var(--text-tertiary)' }}>·</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
          {formatTimestamp(story.publishedAt)}
        </span>
      </div>

      {/* Badges */}
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-sm)',
          marginTop: 'var(--space-md)',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <SeverityBadge severity={story.severity} />
        <CategoryTag category={story.category} />
        {story.origin === 'demo' && (
          <span
            style={{
              fontSize: '0.65rem',
              fontWeight: 500,
              color: 'var(--text-tertiary)',
              background: 'var(--bg)',
              padding: '3px 8px',
              borderRadius: '4px',
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
            }}
          >
            Demo
          </span>
        )}
      </div>

      {/* Claude's reasoning */}
      <p
        style={{
          margin: 0,
          marginTop: 'var(--space-md)',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
        }}
      >
        {story.reasoning}
      </p>

      {/* Suggested actions (collapsible) */}
      {story.suggestedActions.length > 0 && (
        <details style={{ marginTop: 'var(--space-md)' }}>
          <summary
            style={{
              fontSize: '0.8rem',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            Suggested actions ({story.suggestedActions.length})
          </summary>
          <ul
            style={{
              margin: 'var(--space-sm) 0 0 0',
              paddingLeft: 'var(--space-lg)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.8,
            }}
          >
            {story.suggestedActions.map((action, i) => (
              <li key={i}>{action}</li>
            ))}
          </ul>
        </details>
      )}

      {/* Notification info + placeholder actions */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 'var(--space-md)',
          paddingTop: 'var(--space-md)',
          borderTop: '1px solid var(--border-color)',
          flexWrap: 'wrap',
          gap: 'var(--space-sm)',
        }}
      >
        {/* Who was notified */}
        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
          {story.notifiedChannels.length > 0 || story.notifiedHandles.length > 0 ? (
            <>
              Notified:{' '}
              {[...story.notifiedChannels.map(c => `#${c}`), ...story.notifiedHandles].join(' · ')}
            </>
          ) : (
            <span>No alerts sent</span>
          )}
        </div>

        {/* Placeholder action buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          {['Draft Response', 'Escalate', 'Dismiss'].map((label) => (
            <button
              key={label}
              disabled
              title="Response workflow coming in v2"
              style={{
                fontSize: '0.7rem',
                fontWeight: 500,
                padding: '4px 12px',
                borderRadius: 'var(--radius-input)',
                border: '1px solid var(--border-color)',
                background: 'var(--surface)',
                color: 'var(--text-tertiary)',
                cursor: 'not-allowed',
                opacity: 0.6,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
