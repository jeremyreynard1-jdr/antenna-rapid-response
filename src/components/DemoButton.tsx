'use client';

import { useState } from 'react';

export default function DemoButton({ onTriggered }: { onTriggered?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  async function triggerDemo() {
    setLoading(true);
    setLastResult(null);

    try {
      const res = await fetch('/api/demo/trigger', { method: 'POST' });
      const data = await res.json();

      if (res.ok) {
        setLastResult(`${data.severity.toUpperCase()}: ${data.headline.substring(0, 50)}...`);
        onTriggered?.();
      } else {
        setLastResult('Error triggering demo');
      }
    } catch {
      setLastResult('Network error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
      <button
        onClick={triggerDemo}
        disabled={loading}
        aria-label="Trigger a simulated breaking story for demo purposes"
        style={{
          fontSize: '0.875rem',
          fontWeight: 600,
          padding: '10px 20px',
          borderRadius: 'var(--radius-input)',
          border: 'none',
          background: 'var(--accent)',
          color: '#ffffff',
          cursor: loading ? 'wait' : 'pointer',
          opacity: loading ? 0.7 : 1,
          transition: 'opacity 0.15s ease',
          whiteSpace: 'nowrap',
        }}
      >
        {loading ? 'Processing...' : 'Trigger Demo Story'}
      </button>
      <span
        style={{
          fontSize: '0.7rem',
          color: 'var(--text-tertiary)',
          fontStyle: 'italic',
        }}
      >
        Fires a simulated story through the full pipeline
      </span>
      {lastResult && (
        <span
          className="toast-enter"
          style={{
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            background: 'var(--bg)',
            padding: '4px 10px',
            borderRadius: '4px',
          }}
        >
          {lastResult}
        </span>
      )}
    </div>
  );
}
