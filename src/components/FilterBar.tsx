'use client';

import { Severity, Category, DashboardFilters } from '@/lib/types';
import { SEVERITY_LABELS, CATEGORY_LABELS } from '@/lib/constants';

const severityOptions: (Severity | 'all')[] = ['all', 'critical', 'watch', 'informational'];
const categoryOptions: (Category | 'all')[] = ['all', 'regulatory', 'media', 'social', 'competitor', 'other'];

export default function FilterBar({
  filters,
  onFiltersChange,
}: {
  filters: DashboardFilters;
  onFiltersChange: (filters: DashboardFilters) => void;
}) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 'var(--space-lg)',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      {/* Severity filters */}
      <div style={{ display: 'flex', gap: 'var(--space-xs)', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500, marginRight: '4px' }}>
          Severity:
        </span>
        {severityOptions.map((sev) => {
          const isActive = filters.severity === sev;
          return (
            <button
              key={sev}
              onClick={() => onFiltersChange({ ...filters, severity: sev })}
              aria-pressed={isActive}
              style={{
                fontSize: '0.75rem',
                fontWeight: isActive ? 600 : 400,
                padding: '4px 12px',
                borderRadius: 'var(--radius-input)',
                border: isActive ? '1px solid var(--accent)' : '1px solid var(--border-color)',
                background: isActive ? 'var(--accent-light)' : 'var(--surface)',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.12s ease',
              }}
            >
              {sev === 'all' ? 'All' : SEVERITY_LABELS[sev]}
            </button>
          );
        })}
      </div>

      {/* Category filters */}
      <div style={{ display: 'flex', gap: 'var(--space-xs)', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500, marginRight: '4px' }}>
          Category:
        </span>
        {categoryOptions.map((cat) => {
          const isActive = filters.category === cat;
          return (
            <button
              key={cat}
              onClick={() => onFiltersChange({ ...filters, category: cat })}
              aria-pressed={isActive}
              style={{
                fontSize: '0.75rem',
                fontWeight: isActive ? 600 : 400,
                padding: '4px 12px',
                borderRadius: 'var(--radius-input)',
                border: isActive ? '1px solid var(--accent)' : '1px solid var(--border-color)',
                background: isActive ? 'var(--accent-light)' : 'var(--surface)',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.12s ease',
              }}
            >
              {cat === 'all' ? 'All' : CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
