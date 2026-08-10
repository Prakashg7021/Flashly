import { useEffect, useState } from 'react';
import { Badge, Card, EmptyState } from '../components/ui';
import { getNews, type NewsArticle } from '../services/news';

function NewsFeedPage() {
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadNews() {
            try {
                setLoading(true);
                setError('');

                const response = await getNews();
                setArticles(response.data);
            } catch (err) {
                setError('Unable to load news right now. Please try again later.');
            } finally {
                setLoading(false);
            }
        }

        void loadNews();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">News feed</p>
                    <h1 className="mt-2 text-3xl font-semibold text-white">A modern, distraction-free reading experience.</h1>
                </div>
            </div>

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
                <EmptyState title="No stories right now" description="Try checking back later for fresh updates." />
            )}

            {!loading && !error && articles.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {articles.map((article) => {
                        const readMoreUrl = article.source_url;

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
                                    {article.source_name && (
                                        <p className="mt-2 text-xs text-slate-500">Source: {article.source_name}</p>
                                    )}
                                </div>


                                <div className="mt-6 flex flex-wrap gap-2">
                                    <a
                                        href={readMoreUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-full bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                                    >
                                        Read more
                                    </a>

                                    <button className="rounded-full border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white">
                                        Save
                                    </button>

                                    <button className="rounded-full border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white">
                                        Share
                                    </button>
                                </div>

                            </Card>
                        );
                    })}
                </div>
            )
            }
        </div >
    );
}

export default NewsFeedPage;