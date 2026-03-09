'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Story, DashboardFilters } from '@/lib/types';
import StoryCard from './StoryCard';
import FilterBar from './FilterBar';
import DemoButton from './DemoButton';

const REFRESH_INTERVAL = 30_000; // 30 seconds

export default function DashboardClient() {
  const [stories, setStories] = useState<Story[]>([]);
  const [filters, setFilters] = useState<DashboardFilters>({
    severity: 'all',
    category: 'all',
  });
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [storyCount, setStoryCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Track known story IDs to detect new arrivals
  const knownIds = useRef<Set<string>>(new Set());
  const [newIds, setNewIds] = useState<Set<string>>(new Set());

  const fetchStories = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filters.severity !== 'all') params.set('severity', filters.severity);
      if (filters.category !== 'all') params.set('category', filters.category);

      const res = await fetch(`/api/stories?${params}`);
      const data = await res.json();

      // Detect newly arrived stories
      const freshIds = new Set<string>();
      for (const s of data.stories) {
        if (!knownIds.current.has(s.id)) {
          freshIds.add(s.id);
          knownIds.current.add(s.id);
        }
      }
      if (freshIds.size > 0) {
        setNewIds(freshIds);
        // Clear "new" state after animation completes
        setTimeout(() => setNewIds(new Set()), 500);
      }

      setStories(data.stories);
      setStoryCount(data.count);
      setLastChecked(data.timestamp);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch stories:', err);
      setLoading(false);
    }
  }, [filters]);

  // Initial fetch + polling
  useEffect(() => {
    fetchStories();
    const interval = setInterval(fetchStories, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchStories]);

  const formatLastChecked = (ts: string) => {
    return new Date(ts).toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short',
    });
  };

  return (
    <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto', padding: 'var(--space-lg)' }}>
      {/* Dashboard header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 'var(--space-lg)',
          flexWrap: 'wrap',
          gap: 'var(--space-md)',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Rapid Response Monitor
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            AI-assessed severity triage - stories are prioritized by reputational impact, not keywords
          </p>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          {lastChecked && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
              Last checked: {formatLastChecked(lastChecked)}
            </div>
          )}
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
            {storyCount} {storyCount === 1 ? 'story' : 'stories'} tracked
          </div>
        </div>
      </div>

      {/* Demo trigger */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <DemoButton onTriggered={fetchStories} />
      </div>

      {/* Filters */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <FilterBar filters={filters} onFiltersChange={setFilters} />
      </div>

      {/* Story feed */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--text-tertiary)' }}>
          Loading stories...
        </div>
      ) : stories.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: 'var(--space-2xl)',
            background: 'var(--surface)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', margin: 0 }}>
            No stories yet
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-sm)' }}>
            Click &quot;Trigger Demo Story&quot; above to see the system in action, or configure a webhook to receive live stories
          </p>
        </div>
      ) : (
        <div
          role="feed"
          aria-label="Monitored stories"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-md)',
          }}
        >
          {stories.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              isNew={newIds.has(story.id)}
            />
          ))}
        </div>
      )}

      {/* ARIA live region for critical story announcements */}
      <div role="alert" aria-live="assertive" className="sr-only" style={{ position: 'absolute', left: '-9999px' }}>
        {stories.filter(s => s.severity === 'critical' && newIds.has(s.id)).map(s => (
          <span key={s.id}>Critical alert: {s.headline}</span>
        ))}
      </div>
    </div>
  );
}
