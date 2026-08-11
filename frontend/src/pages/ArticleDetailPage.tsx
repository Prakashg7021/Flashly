import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, Card, EmptyState } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import {
    getArticleById,
    getSavedArticleIds,
    saveArticle,
    unsaveArticle,
    markArticleRead,
    type NewsArticle,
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
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
}

function ArticleDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [article, setArticle] = useState<NewsArticle | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [isSaved, setIsSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [shareMessage, setShareMessage] = useState(false);

    useEffect(() => {
        async function loadArticle() {
            if (!id) return;

            try {
                setLoading(true);
                setError('');

                // Cleaned up the duplicate declaration below
                const response = await getArticleById(Number(id));
                setArticle(response.data);

                if (user) {
                    markArticleRead(Number(id)).catch(() => { });
                }
                if (user) {
                    const savedRes = await getSavedArticleIds();
                    setIsSaved(savedRes.data.includes(Number(id)));
                }
            } catch {
                setError('This article could not be found.');
            } finally {
                setLoading(false);
            }
        }

        void loadArticle();
    }, [id, user]);


    async function handleToggleSave() {
        if (!article) return;

        if (!user) {
            setError('Please log in to save articles.');
            return;
        }

        setSaving(true);
        try {
            if (isSaved) {
                await unsaveArticle(article.id);
                setIsSaved(false);
            } else {
                await saveArticle(article.id);
                setIsSaved(true);
            }
        } catch {
            // ignore
        } finally {
            setSaving(false);
        }
    }

    async function handleShare() {
        if (!article) return;

        const shareData = {
            title: article.title,
            text: article.summary,
            url: window.location.href,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch {
                // cancelled
            }
        } else {
            try {
                await navigator.clipboard.writeText(window.location.href);
                setShareMessage(true);
                setTimeout(() => setShareMessage(false), 2000);
            } catch {
                // ignore
            }
        }
    }

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-64 animate-pulse rounded-2xl bg-slate-800" />
                <div className="h-8 w-3/4 animate-pulse rounded bg-slate-800" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-800" />
            </div>
        );
    }

    if (error || !article) {
        return (
            <EmptyState
                title="Article not found"
                description={error || 'This article may have been removed.'}
            />
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <button
                onClick={() => navigate(-1)}
                className="text-sm font-semibold text-sky-400 transition hover:text-sky-300"
            >
                ← Back
            </button>

            {article.image_url && (
                <div
                    className="h-64 w-full rounded-2xl bg-cover bg-center md:h-96"
                    style={{ backgroundImage: `url(${article.image_url})` }}
                />
            )}

            <div>
                {article.category && <Badge>{article.category}</Badge>}

                <h1 className="mt-4 text-3xl font-bold leading-tight text-white md:text-4xl">
                    {article.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-400">
                    {article.source_name && <span className="font-medium text-slate-300">{article.source_name}</span>}
                    {article.source_name && article.published_at && <span>•</span>}
                    {article.published_at && <span>{formatDate(article.published_at)}</span>}
                    <span>•</span>
                    <span>{readTime(article.summary)}</span>
                </div>
            </div>

            <Card>
                <h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-400">Summary</h2>
                <p className="mt-3 text-base leading-7 text-slate-300">{article.summary}</p>
            </Card>

            {article.key_points && article.key_points.length > 0 && (
                <Card>
                    <h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-400">Key points</h2>
                    <ul className="mt-3 space-y-2">
                        {article.key_points.map((point, i) => (
                            <li key={i} className="flex gap-3 text-sm leading-6 text-slate-300">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                                {point}
                            </li>
                        ))}
                    </ul>
                </Card>
            )}

            <div className="flex flex-wrap gap-3">
                <button
                    onClick={handleToggleSave}
                    disabled={saving}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${isSaved
                        ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                        : 'border-slate-700 text-slate-200 hover:border-sky-400 hover:text-white'
                        }`}
                >
                    {isSaved ? 'Saved' : 'Save'}
                </button>

                <button
                    onClick={handleShare}
                    className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white"
                >
                    {shareMessage ? 'Link copied!' : 'Share'}
                </button>

                {/* FIXED: Added missing opening '<a' here */}
                <a
                    href={article.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                >
                    Read original
                </a>
            </div> {/* Closes the buttons wrapper container */}

        </div >
    );
}

export default ArticleDetailPage;