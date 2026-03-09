import Header from '@/components/Header';
import SetupForm from '@/components/SetupForm';

export const dynamic = 'force-dynamic';

export default function SetupPage() {
  return (
    <>
      <Header />
      <main style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: 'var(--space-lg)' }}>
        <div style={{ marginBottom: 'var(--space-lg)' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Setup
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Configure company context, Slack routing, and alert behavior
          </p>
        </div>
        <SetupForm />
      </main>
    </>
  );
}
