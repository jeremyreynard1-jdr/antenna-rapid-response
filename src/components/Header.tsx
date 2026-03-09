'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();

  return (
    <header
      style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border-color)',
        padding: 'var(--space-md) var(--space-lg)',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--max-width)',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-lg)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <Link
            href="/"
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              textDecoration: 'none',
              letterSpacing: '-0.01em',
            }}
          >
            Antenna
          </Link>
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 500,
              color: 'var(--accent)',
              background: 'var(--accent-light)',
              padding: '2px 8px',
              borderRadius: '4px',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            AI-assessed
          </span>
        </div>

        <nav style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
          <Link
            href="/"
            style={{
              fontSize: '0.875rem',
              fontWeight: pathname === '/' ? 600 : 400,
              color: pathname === '/' ? 'var(--accent)' : 'var(--text-secondary)',
              textDecoration: 'none',
              padding: '4px 0',
              borderBottom: pathname === '/' ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            Dashboard
          </Link>
          <Link
            href="/setup"
            style={{
              fontSize: '0.875rem',
              fontWeight: pathname === '/setup' ? 600 : 400,
              color: pathname === '/setup' ? 'var(--accent)' : 'var(--text-secondary)',
              textDecoration: 'none',
              padding: '4px 0',
              borderBottom: pathname === '/setup' ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            Setup
          </Link>
        </nav>
      </div>
    </header>
  );
}
