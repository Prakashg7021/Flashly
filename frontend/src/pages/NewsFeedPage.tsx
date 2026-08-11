import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge, Card, EmptyState } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getForYouNews } from '../services/news';

import {
    getCategories,
    getNews,
    getSavedArticleIds,
    saveArticle,
    unsaveArticle,
    type NewsArticle,
    type PaginationInfo,
} from '../services/news';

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

function NewsFeedPage() {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    const categoryFromUrl = searchParams.get('category') || '';

    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [categories, setCategories] = useState<string[]>([]);
    const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
    const [savingIds, setSavingIds] = useState<Set<number>>(new Set());
    const [shareMessage, setShareMessage] = useState<number | null>(null);

    const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl);
    const [searchInput, setSearchInput] = useState('');
    const [activeSearch, setActiveSearch] = useState('');
    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [showForYou, setShowForYou] = useState(false);

    useEffect(() => {
        async function loadCategories() {
            try {
                const res = await getCategories();
                setCategories(res.data);
            } catch {
                setCategories([]);
            }
        }

        void loadCategories();
    }, []);

    useEffect(() => {
        async function loadSavedIds() {
            if (!user) {
                setSavedIds(new Set());
                return;
            }
            try {
                const res = await getSavedArticleIds();
                setSavedIds(new Set(res.data));
            } catch {
                setSavedIds(new Set());
            }
        }

        void loadSavedIds();
    }, [user]);

    useEffect(() => {
        async function loadNews() {
            try {
                setLoading(true);
                setError('');

                const response = showForYou
                    ? await getForYouNews({ page, limit: 12 })
                    : await getNews({
                        category: selectedCategory || undefined,
                        search: activeSearch || undefined,
                        page,
                        limit: 12,
                    });

                setArticles(response.data);
                setPagination(response.pagination ?? null);
            } catch {
                setError('Unable to load news right now. Please try again later.');
            } finally {
                setLoading(false);
            }
        }

        void loadNews();
    }, [selectedCategory, activeSearch, page, showForYou]);

    function handleCategoryClick(category: string) {
        const next = selectedCategory === category ? '' : category;
        setSelectedCategory(next);
        setPage(1);
        setSearchParams(next ? { category: next } : {});
    }

    function handleSearchSubmit(event: React.FormEvent) {
        event.preventDefault();
        setActiveSearch(searchInput.trim());
        setPage(1);
    }

    function handleClearFilters() {
        setSelectedCategory('');
        setSearchInput('');
        setActiveSearch('');
        setPage(1);
        setSearchParams({});
    }

    async function handleRefresh() {
        setRefreshing(true);
        try {
            const response = await getNews({
                category: selectedCategory || undefined,
                search: activeSearch || undefined,
                page,
                limit: 12,
            });
            setArticles(response.data);
            setPagination(response.pagination ?? null);
        } catch {
            setError('Unable to refresh news right now.');
        } finally {
            setRefreshing(false);
        }
    }

    async function handleToggleSave(articleId: number) {
        if (!user) {
            setError('Please log in to save articles.');
            return;
        }

        setSavingIds((prev) => new Set(prev).add(articleId));

        try {
            if (savedIds.has(articleId)) {
                await unsaveArticle(articleId);
                setSavedIds((prev) => {
                    const next = new Set(prev);
                    next.delete(articleId);
                    return next;
                });
            } else {
                await saveArticle(articleId);
                setSavedIds((prev) => new Set(prev).add(articleId));
            }
        } catch {
            // silently ignore; could add a toast here
        } finally {
            setSavingIds((prev) => {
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
                // user cancelled share, do nothing
            }
        } else {
            try {
                await navigator.clipboard.writeText(article.source_url);
                setShareMessage(article.id);
                setTimeout(() => setShareMessage(null), 2000);
            } catch {
                // clipboard failed silently
            }
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">News feed</p>
                    <h1 className="mt-2 text-3xl font-semibold text-white">A modern, distraction-free reading experience.</h1>
                </div>

                <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white disabled:opacity-50"
                >
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {/* Search bar */}
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search stories..."
                    className="flex-1 rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                    type="submit"
                    className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                >
                    Search
                </button>
                {(selectedCategory || activeSearch) && (
                    <button
                        type="button"
                        onClick={handleClearFilters}
                        className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-rose-400 hover:text-white"
                    >
                        Clear
                    </button>
                )}
            </form>
            <div className="flex gap-2">
                <button
                    onClick={() => {
                        setShowForYou(true);
                        setSelectedCategory('');
                        setActiveSearch('');
                        setSearchInput('');
                        setPage(1);
                    }}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${showForYou
                            ? 'bg-sky-500 text-slate-950'
                            : 'border border-slate-700 text-slate-200 hover:border-sky-400'
                        }`}
                >
                    For You
                </button>
                <button
                    onClick={() => {
                        setShowForYou(false);
                        setPage(1);
                    }}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${!showForYou
                            ? 'bg-sky-500 text-slate-950'
                            : 'border border-slate-700 text-slate-200 hover:border-sky-400'
                        }`}
                >
                    All News
                </button>
            </div>
            {/* Category filter chips */}
            {categories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                        <button key={category} onClick={() => handleCategoryClick(category)}>
                            <Badge
                                className={
                                    selectedCategory === category
                                        ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                                        : ''
                                }
                            >
                                {category}
                            </Badge>
                        </button>
                    ))}
                </div>
            )}

            {loading && (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="flex h-full flex-col animate-pulse">
                            <div className="h-36 rounded-2xl bg-slate-800" />
                            <div className="mt-4 space-y-3">
                                <div className="h-4 w-20 rounded-full bg-slate-800" />
                                <div className="h-5 w-full rounded bg-slate-800" />
                                <div className="h-4 w-3/4 rounded bg-slate-800" />
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {!loading && error && <EmptyState title="Something went wrong" description={error} />}

            {!loading && !error && articles.length === 0 && (
                <EmptyState
                    title="No stories found"
                    description={
                        selectedCategory || activeSearch
                            ? 'Try a different search term or category.'
                            : 'Check back later for fresh updates.'
                    }
                />
            )}

            {!loading && !error && articles.length > 0 && (
                <>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {articles.map((article) => {
                            const isSaved = savedIds.has(article.id);
                            const isSaving = savingIds.has(article.id);

                            return (
                                <Card key={article.id} className="flex h-full flex-col">
                                    {article.image_url ? (
                                        <div
                                            className="h-36 rounded-2xl bg-cover bg-center"
                                            style={{ backgroundImage: `url(${article.image_url})` }}
                                        />
                                    ) : (
                                        <div className="h-36 rounded-2xl bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.25),_transparent_60%),linear-gradient(135deg,_#0f172a,_#111827)]" />
                                    )}

                                    <div className="mt-4 flex-1">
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
                                    </div>


                                    <div className="mt-5 flex flex-wrap gap-2">
                                        {/* <a
                                            href={article.source_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-full bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                                        >
                                            Read more
                                        </a> */}
                                        <Link
                                            to={`/article/${article.id}`}
                                            className="rounded-full bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                                        >
                                            Read more
                                        </Link>
                                        <button
                                            onClick={() => handleToggleSave(article.id)}
                                            disabled={isSaving}
                                            className={`rounded-full border px-3 py-2 text-sm font-semibold transition disabled:opacity-50 ${isSaved
                                                ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                                                : 'border-slate-700 text-slate-200 hover:border-sky-400 hover:text-white'
                                                }`}
                                        >
                                            {isSaved ? 'Saved' : 'Save'}
                                        </button>

                                        <button
                                            onClick={() => handleShare(article)}
                                            className="rounded-full border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white"
                                        >
                                            {shareMessage === article.id ? 'Link copied!' : 'Share'}
                                        </button>
                                    </div>


                                </Card>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.total_pages > 1 && (
                        <div className="flex items-center justify-center gap-4 pt-4">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="text-sm text-slate-400">
                                Page {pagination.page} of {pagination.total_pages}
                            </span>

                            <button
                                onClick={() => setPage((p) => p + 1)}
                                disabled={!pagination.has_next}
                                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )
            }
        </div >
    );
}

export default NewsFeedPage;