
import { useEffect, useState } from 'react';
import { Badge, Card, EmptyState } from '../components/ui';
import {
  getCategories,
  getNews,
  type NewsArticle,
} from '../services/news';

const RECENT_SEARCHES_KEY = 'flashly_recent_searches';
const MAX_RECENT_SEARCHES = 6;

function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string) {
  const current = loadRecentSearches();

  const next = [
    term,
    ...current.filter(
      (t) => t.toLowerCase() !== term.toLowerCase(),
    ),
  ].slice(0, MAX_RECENT_SEARCHES);

  localStorage.setItem(
    RECENT_SEARCHES_KEY,
    JSON.stringify(next),
  );

  return next;
}

function readTime(summary: string) {
  const words = summary.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));

  return `${minutes} min read`;
}

function formatDate(date: string | null) {
  if (!date) return 'Date unavailable';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable';
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function SearchPage() {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const [results, setResults] = useState<NewsArticle[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularTopics, setPopularTopics] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setRecentSearches(loadRecentSearches());

    async function loadTopics() {
      try {
        const res = await getCategories();
        setPopularTopics(res.data);
      } catch {
        setPopularTopics([]);
      }
    }

    void loadTopics();
  }, []);

  async function runSearch(term: string, mode: 'search' | 'category' = 'search') {
    if (!term.trim()) return;

    try {
      setLoading(true);
      setError('');
      setHasSearched(true);
      setActiveQuery(term);

      const response =
        mode === 'category'
          ? await getNews({ category: term.trim(), page: 1, limit: 12 })
          : await getNews({ search: term.trim(), page: 1, limit: 12 });

      setResults(response.data);

      if (mode === 'search') {
        setRecentSearches(saveRecentSearch(term.trim()));
      }
    } catch {
      setError('Unable to search right now. Please try again later.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void runSearch(query, 'search');
  }

  function handleRecentClick(term: string) {
    setQuery(term);
    void runSearch(term, 'search');
  }

  function handleTopicClick(term: string) {
    setQuery(term);
    void runSearch(term, 'category');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-sky-400">
          Search
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
          Find stories quickly
        </h1>

        <p className="mt-2 text-slate-400">
          Search news by keyword, topic, or subject.
        </p>
      </div>

      {/* Search */}
      <Card>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            placeholder="Search topics, authors, or keywords"
          />

          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Recent searches */}
        {recentSearches.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-400">
            <span className="font-semibold text-slate-200">
              Recent searches
            </span>

            {recentSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleRecentClick(item)}
                className="rounded-full bg-slate-800 px-3 py-1 transition hover:bg-slate-700"
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {/* Popular topics */}
        {popularTopics.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-400">
            <span className="font-semibold text-slate-200">
              Popular topics
            </span>

            {popularTopics.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleTopicClick(item)}
                className="rounded-full bg-slate-800 px-3 py-1 transition hover:bg-slate-700"
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Loading */}
      {loading && (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-5 w-24 rounded bg-slate-800" />
              <div className="mt-4 h-6 w-3/4 rounded bg-slate-800" />
              <div className="mt-3 h-4 w-full rounded bg-slate-800" />
              <div className="mt-2 h-4 w-2/3 rounded bg-slate-800" />
              <div className="mt-5 h-4 w-1/2 rounded bg-slate-800" />
            </Card>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <EmptyState
          title="Something went wrong"
          description={error}
        />
      )}

      {/* No search yet */}
      {!loading && !error && !hasSearched && (
        <EmptyState
          title="Search for stories"
          description="Type a keyword above or tap a recent search or popular topic to get started."
        />
      )}

      {/* No results */}
      {!loading &&
        !error &&
        hasSearched &&
        results.length === 0 && (
          <EmptyState
            title="No results found"
            description={`No stories matched "${activeQuery}". Try a different keyword or browse popular topics.`}
          />
        )}

      {/* Results */}
      {!loading &&
        !error &&
        results.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Search results
                </p>

                <h2 className="mt-1 text-2xl font-semibold text-white">
                  Results for "{activeQuery}"
                </h2>
              </div>

              <span className="text-sm text-slate-500">
                {results.length} result
                {results.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {results.map((result) => (
                <Card key={result.id}>
                  {result.category && (
                    <Badge>{result.category}</Badge>
                  )}

                  <h2 className="mt-3 text-xl font-semibold text-white">
                    {result.title}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {result.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {result.source_name && (
                      <span>{result.source_name}</span>
                    )}

                    {result.source_name && <span>•</span>}

                    <span>
                      {formatDate(result.published_at)}
                    </span>

                    <span>•</span>

                    <span>{readTime(result.summary)}</span>
                  </div>

                  <a
                    href={result.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                  >
                    Read more
                  </a>
                </Card>
              ))}
            </div>
          </section>
        )}
    </div>
  );
}

export default SearchPage;

