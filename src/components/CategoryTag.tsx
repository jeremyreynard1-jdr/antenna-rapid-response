import { Category } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/constants';

export default function CategoryTag({ category }: { category: Category }) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: '0.7rem',
        fontWeight: 500,
        letterSpacing: '0.02em',
        padding: '3px 10px',
        borderRadius: '4px',
        border: '1px solid var(--accent)',
        color: 'var(--accent)',
        lineHeight: 1.4,
      }}
    >
      {CATEGORY_LABELS[category]}
    </span>
  );
}
