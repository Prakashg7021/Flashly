import { useEffect, useState } from 'react';
import { Badge, Card, EmptyState } from '../components/ui';
import { getSavedArticles, unsaveArticle, type NewsArticle } from '../services/news';

function readTime(summary: string) {
  const words = summary.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function SavedArticlesPage() {
  const [saved, setSaved] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());
  const [shareMessage, setShareMessage] = useState<number | null>(null);

  useEffect(() => {
    async function loadSaved() {
      try {
        setLoading(true);
        setError('');
        const response = await getSavedArticles();
        setSaved(response.data);
      } catch {
        setError('Unable to load saved articles right now.');
      } finally {
        setLoading(false);
      }
    }

    void loadSaved();
  }, []);

  async function handleRemove(articleId: number) {
    setRemovingIds((prev) => new Set(prev).add(articleId));

    try {
      await unsaveArticle(articleId);
      setSaved((prev) => prev.filter((a) => a.id !== articleId));
    } catch {
      // ignore, could add a toast
    } finally {
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(articleId);
        return next;
      });
    }
  }

  async function handleShare(article: NewsArticle) {
    const shareData = {
      title: article.title,
      text: article.summary,
      url: article.source_url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(article.source_url);
        setShareMessage(article.id);
        setTimeout(() => setShareMessage(null), 2000);
      } catch {
        // ignore
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Saved articles</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Keep your favorite stories organized.</h1>
      </div>

      {loading && (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-5 w-3/4 rounded bg-slate-800" />
              <div className="mt-3 h-4 w-full rounded bg-slate-800" />
              <div className="mt-2 h-4 w-2/3 rounded bg-slate-800" />
            </Card>
          ))}
        </div>
      )}

      {!loading && error && <EmptyState title="Something went wrong" description={error} />}

      {!loading && !error && saved.length === 0 && (
        <EmptyState
          title="Nothing saved yet"
          description="Bookmark stories you want to revisit later and they'll appear here."
        />
      )}

      {!loading && !error && saved.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {saved.map((article) => {
            const isRemoving = removingIds.has(article.id);

            return (
              <Card key={article.id}>
                {article.category && <Badge>{article.category}</Badge>}
                <h2 className="mt-3 text-xl font-semibold text-white">{article.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{article.summary}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  {article.source_name && <span>{article.source_name}</span>}
                  {article.source_name && article.published_at && <span>•</span>}
                  {article.published_at && <span>{formatDate(article.published_at)}</span>}
                  <span>•</span>
                  <span>{readTime(article.summary)}</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {/* FIXED: Added the missing opening tag here */}
                  <a
                    href={article.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                  >
                    Open article
                  </a>

                  <button
                    onClick={() => handleRemove(article.id)}
                    disabled={isRemoving}
                    className="rounded-full border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-rose-400 hover:text-white disabled:opacity-50"
                  >
                    {isRemoving ? 'Removing...' : 'Remove'}
                  </button>

                  <button
                    onClick={() => handleShare(article)}
                    className="rounded-full border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white"
                  >
                    {shareMessage === article.id ? 'Link copied!' : 'Share'}
                  </button>
                </div>
              </Card> // FIXED: Must match your opening <Card> tag
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SavedArticlesPage;