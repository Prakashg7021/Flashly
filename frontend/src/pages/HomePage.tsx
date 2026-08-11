
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { getForYouNews } from '../services/news';
import {
  getCategories,
  getNews,
  type NewsArticle,
} from '../services/news';

const features = [
  {
    title: 'Personalized Briefings',
    description:
      'Get concise overviews tailored to the topics you care about most.',
  },
  {
    title: 'Smart Categories',
    description:
      'Explore sports, tech, culture, politics, and more with one click.',
  },
  {
    title: 'Save for Later',
    description:
      'Bookmark stories and revisit them when your schedule allows.',
  },
];

function readTime(summary: string) {
  const words = summary.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function HomePage() {
  const { user, loading } = useAuth();

  const [trending, setTrending] = useState<NewsArticle[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    async function loadHomeData() {
      try {
        setDataLoading(true);

        const newsPromise = user
          ? getForYouNews({ page: 1, limit: 4 })
          : getNews({ page: 1, limit: 4 });

        const [newsRes, categoriesRes] = await Promise.all([
          newsPromise,
          getCategories(),
        ]);

        setTrending(newsRes.data);
        setCategories(categoriesRes.data);
      } catch {
        setTrending([]);
        setCategories([]);
      } finally {
        setDataLoading(false);
      }
    }

    void loadHomeData();
  }, [user]);

  // While AuthContext is checking localStorage/token with /api/auth/me,
  // don't show the wrong authentication state.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        Loading Flashly...
      </div>
    );
  }

  const isUserAuthenticated = !!user;
  const topStory = trending[0];
  const restTrending = trending.slice(1);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">
            AI-powered news
          </p>

          <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-white md:text-6xl">
            AI News. In a Flash.
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-400">
            Personalized news that feels built for you.
          </p>

          <p className="mt-4 max-w-2xl leading-7 text-slate-400">
            Flashly brings together trusted reporting, smart summaries, and
            curated recommendations for the stories shaping your day.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {!isUserAuthenticated ? (
              <>
                <Link
                  to="/signup"
                  className="rounded-lg bg-sky-600 px-5 py-3 font-semibold text-white transition hover:bg-sky-500"
                >
                  Create account
                </Link>

                <Link
                  to="/login"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-5 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Login
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/news"
                  className="rounded-lg bg-sky-600 px-5 py-3 font-semibold text-white transition hover:bg-sky-500"
                >
                  Explore feed
                </Link>

                <Link
                  to="/profile"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-5 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  View profile
                </Link>
              </>
            )}
          </div>

          {isUserAuthenticated && user && (
            <p className="mt-5 text-sm text-slate-500">
              Welcome back,{' '}
              <span className="font-medium text-slate-300">
                {user.full_name || user.email}
              </span>
              .
            </p>
          )}
        </div>

        {/* Today's briefing */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm uppercase tracking-[0.3em] text-sky-400">
              Today&apos;s briefing
            </p>

            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              Live
            </span>
          </div>

          <div className="mt-6">
            {dataLoading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-4 w-20 rounded bg-slate-800" />
                <div className="h-6 w-full rounded bg-slate-800" />
                <div className="h-4 w-3/4 rounded bg-slate-800" />
              </div>
            ) : topStory ? (
              <>
                <p className="text-sm text-slate-500">Top story</p>

                <h2 className="mt-2 text-2xl font-semibold leading-tight text-white">
                  {topStory.title}
                </h2>

                <p className="mt-4 text-sm leading-6 text-slate-400">
                  {topStory.summary}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-500">
                No stories available right now.
              </p>
            )}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-2xl font-bold text-white">
                {trending.length}
              </p>
              <p className="mt-1 text-sm text-slate-500">Latest stories</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-2xl font-bold text-white">
                {categories.length}
              </p>
              <p className="mt-1 text-sm text-slate-500">Categories</p>
            </div>
          </div>
        </Card>
      </section>

      {/* Features */}
      <section className="grid gap-4 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title}>
            <h3 className="text-lg font-semibold text-white">
              {feature.title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {feature.description}
            </p>
          </Card>
        ))}
      </section>

      {/* Trending + Categories */}
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-400">
                Trending now
              </p>

              <h2 className="mt-2 text-2xl font-semibold text-white">
                What people are reading
              </h2>
            </div>

            <Link
              to="/news"
              className="text-sm font-semibold text-sky-400 transition hover:text-sky-300"
            >
              View all
            </Link>
          </div>

          <div className="mt-6 space-y-3">
            {dataLoading &&
              [1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
                >
                  <div className="h-4 w-3/4 rounded bg-slate-800" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-slate-800" />
                </div>
              ))}

            {!dataLoading && restTrending.length === 0 && (
              <p className="text-sm text-slate-500">
                No trending stories right now.
              </p>
            )}

            {!dataLoading &&
              restTrending.map((article) => (
                <a
                  key={article.id}
                  href={article.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-2xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-sky-500/50"
                >
                  <h3 className="font-semibold text-white">
                    {article.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-400">
                    {article.category ?? 'General'} •{' '}
                    {readTime(article.summary)}
                  </p>
                </a>
              ))}
          </div>
        </Card>

        <Card>
          <p className="text-sm uppercase tracking-[0.3em] text-sky-400">
            Explore by topic
          </p>

          <h2 className="mt-2 text-2xl font-semibold text-white">
            Browse the categories that matter
          </h2>

          <div className="mt-6 flex flex-wrap gap-2">
            {dataLoading && (
              <p className="text-sm text-slate-500">
                Loading categories...
              </p>
            )}

            {!dataLoading && categories.length === 0 && (
              <p className="text-sm text-slate-500">No categories yet.</p>
            )}

            {!dataLoading &&
              categories.map((category) => (
                <Link
                  key={category}
                  to={`/news?category=${category}`}
                >
                  <Badge>{category}</Badge>
                </Link>
              ))}
          </div>

          <Link
            to="/search"
            className="mt-8 inline-flex rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            Search stories
          </Link>
        </Card>
      </section>

      {/* Footer */}
      <footer className="rounded-[2rem] border border-slate-800 bg-slate-900/80 px-6 py-8 text-center text-sm text-slate-400">
        <p>
          Flashly is crafted for readers who want clarity, depth, and a more
          human news experience.
        </p>
      </footer>
    </div>
  );
}

export default HomePage;
