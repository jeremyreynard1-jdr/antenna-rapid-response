export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  return (
    <main style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: 'var(--space-lg)' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>
        Antenna
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>
        Rapid Response Monitor - Dashboard loading...
      </p>
    </main>
  );
}
