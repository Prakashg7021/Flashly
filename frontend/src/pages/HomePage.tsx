import { Link } from 'react-router-dom';
import { Badge, Card } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';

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

const trending = [
  {
    title: 'AI tools reshape how teams consume breaking news',
    meta: 'Technology • 12 min read',
  },
  {
    title: 'Global markets rally as policy shifts reset expectations',
    meta: 'Markets • 8 min read',
  },
  {
    title: 'City leaders unveil a new climate resilience roadmap',
    meta: 'World • 6 min read',
  },
];

const categories = [
  'Technology',
  'World',
  'Sports',
  'Lifestyle',
  'Science',
  'Business',
];

function HomePage() {
  const { user, loading } = useAuth();

  // While AuthContext is checking localStorage/token with /api/auth/me,
  // don't show the wrong authentication state.
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-slate-400">Loading Flashly...</p>
      </div>
    );
  }

  const isUserAuthenticated = !!user;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-900 p-8 shadow-xl md:p-10">
          <Badge>AI-powered news</Badge>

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
            <p className="text-sm text-slate-500">Top story</p>

            <h2 className="mt-2 text-2xl font-semibold leading-tight text-white">
              How AI companions are reshaping the way people read the news
            </h2>

            <p className="mt-4 text-sm leading-6 text-slate-400">
              A deeper look at why readers are embracing faster, more
              intelligent summaries without losing context.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-2xl font-bold text-white">24</p>
              <p className="mt-1 text-sm text-slate-500">Saved</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-2xl font-bold text-white">6</p>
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
            {trending.map((article) => (
              <div
                key={article.title}
                className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
              >
                <h3 className="font-semibold text-white">
                  {article.title}
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  {article.meta}
                </p>
              </div>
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
            {categories.map((category) => (
              <Badge key={category}>{category}</Badge>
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