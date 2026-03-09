import { Severity } from '@/lib/types';
import { SEVERITY_LABELS } from '@/lib/constants';

const SEVERITY_STYLES: Record<Severity, { bg: string; color: string }> = {
  critical: { bg: 'var(--severity-critical)', color: '#ffffff' },
  watch: { bg: 'var(--severity-watch)', color: '#ffffff' },
  informational: { bg: 'var(--severity-info)', color: '#ffffff' },
};

export default function SeverityBadge({ severity }: { severity: Severity }) {
  const style = SEVERITY_STYLES[severity];

  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: '0.7rem',
        fontWeight: 600,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        padding: '3px 10px',
        borderRadius: '4px',
        background: style.bg,
        color: style.color,
        lineHeight: 1.4,
      }}
    >
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
