import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card, EmptyState } from '../components/ui';
import { getCurrentUser } from '../services/auth';
import { getNews, type NewsArticle } from '../services/news';

const READ_ALERTS_KEY = 'flashly_read_alert_ids';

function loadReadIds(): Set<number> {
  try {
    const raw = localStorage.getItem(READ_ALERTS_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: Set<number>) {
  localStorage.setItem(READ_ALERTS_KEY, JSON.stringify(Array.from(ids)));
}

function timeAgo(dateStr: string | null) {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function NotificationsPage() {
  const [preferredCategories, setPreferredCategories] = useState<string[]>([]);
  const [alerts, setAlerts] = useState<NewsArticle[]>([]);
  const [readIds, setReadIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAlerts() {
      try {
        setLoading(true);
        setError('');
        setReadIds(loadReadIds());

        const userRes = await getCurrentUser();
        const categories = userRes.data.user?.preferred_categories || [];
        setPreferredCategories(categories);

        if (categories.length === 0) {
          setAlerts([]);
          return;
        }

        const results = await Promise.all(
          categories.map((category) => getNews({ category, page: 1, limit: 5 }))
        );

        const merged = results.flatMap((res) => res.data);
        const deduped = Array.from(new Map(merged.map((a) => [a.id, a])).values());

        deduped.sort((a, b) => {
          const dateA = a.published_at ? new Date(a.published_at).getTime() : 0;
          const dateB = b.published_at ? new Date(b.published_at).getTime() : 0;
          return dateB - dateA;
        });

        setAlerts(deduped.slice(0, 10));
      } catch {
        setError('Unable to load alerts right now.');
      } finally {
        setLoading(false);
      }
    }

    void loadAlerts();
  }, []);

  function markAsRead(articleId: number) {
    setReadIds((prev) => {
      const next = new Set(prev).add(articleId);
      saveReadIds(next);
      return next;
    });
  }

  function markAllAsRead() {
    setReadIds((prev) => {
      const next = new Set(prev);
      alerts.forEach((a) => next.add(a.id));
      saveReadIds(next);
      return next;
    });
  }

  const unreadCount = alerts.filter((a) => !readIds.has(a.id)).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Notifications</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Stay up to date without feeling overwhelmed.</h1>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-5 w-2/3 rounded bg-slate-800" />
              <div className="mt-3 h-4 w-full rounded bg-slate-800" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Notifications</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Stay up to date without feeling overwhelmed.</h1>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400"
          >
            Mark all as read
          </button>
        )}
      </div>

      {preferredCategories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
          <span className="font-semibold text-slate-200">Following:</span>
          {preferredCategories.map((c) => (
            <Badge key={c}>{c}</Badge>
          ))}
        </div>
      )}

      {error && <EmptyState title="Something went wrong" description={error} />}

      {!error && preferredCategories.length === 0 && (
        <EmptyState
          title="No categories followed yet"
          description="Pick your favorite topics on your profile to start getting personalized alerts."
        />
      )}

      {!error && preferredCategories.length > 0 && alerts.length === 0 && (
        <EmptyState
          title="You're all caught up"
          description="New alerts will appear here whenever a story is published in your followed categories."
        />
      )}

      {!error && alerts.length > 0 && (
        <div className="space-y-4">
          {alerts.map((alert) => {
            const isRead = readIds.has(alert.id);

            // ... your action buttons above

            return (
              <Card key={alert.id}>
                <div className="mt-3 flex gap-2">
                  <a href={alert.source_url} /* ... rest of your a props */>
                    Read story
                  </a>

                  {!isRead && (
                    <button onClick={() => markAsRead(alert.id)} /* ... rest of your button props */>
                      Mark as read
                    </button>
                  )}
                </div> {/* Closes the buttons wrapper */}

                {!isRead && (
                  <span className="shrink-0 rounded-full bg-sky-500/15 px-3 py-1 text-sm font-medium text-sky-300">
                    New
                  </span>
                )}
              </Card> // FIXED: Ensure this closes the item container before moving to the next array item
            );
          })}

        </div>
      )
      }

      {
        preferredCategories.length === 0 && (
          <Link
            to="/profile"
            className="inline-flex rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            Set your preferences
          </Link>
        )
      }
    </div >
  );
}

export default NotificationsPage;