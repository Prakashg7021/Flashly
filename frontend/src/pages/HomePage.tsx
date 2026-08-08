import { Link } from 'react-router-dom';
import { Badge, Card } from '../components/ui';

const features = [
  { title: 'Personalized Briefings', description: 'Get concise overviews tailored to the topics you care about most.' },
  { title: 'Smart Categories', description: 'Explore sports, tech, culture, politics, and more with one click.' },
  { title: 'Save for Later', description: 'Bookmark stories and revisit them when your schedule allows.' },
];

const trending = [
  { title: 'AI tools reshape how teams consume breaking news', meta: 'Technology • 12 min read' },
  { title: 'Global markets rally as policy shifts reset expectations', meta: 'Markets • 8 min read' },
  { title: 'City leaders unveil a new climate resilience roadmap', meta: 'World • 6 min read' },
];

const categories = ['Technology', 'World', 'Sports', 'Lifestyle', 'Science', 'Business'];

function HomePage() {
  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900/80 shadow-2xl shadow-slate-950/30">
        <div className="grid gap-10 px-6 py-10 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-10 lg:py-14">
          <div className="space-y-6">
            <Badge>AI News. In a Flash.</Badge>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Personalized news that feels built for you.
              </h1>
              <p className="max-w-2xl text-lg text-slate-400">
                Flashly brings together trusted reporting, smart summaries, and curated recommendations for the stories shaping your day.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup" className="rounded-full bg-sky-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-sky-400">
                Create account
              </Link>
              <Link to="/news" className="rounded-full border border-slate-700 px-5 py-3 font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white">
                Explore feed
              </Link>
            </div>
          </div>
          <Card className="space-y-4 bg-slate-950/80">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Today’s briefing</h2>
              <Badge>Live</Badge>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm text-sky-400">Top story</p>
              <h3 className="mt-2 text-lg font-semibold text-white">How AI companions are reshaping the way people read the news</h3>
              <p className="mt-3 text-sm text-slate-400">A deeper look at why readers are embracing faster, more intelligent summaries without losing context.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-sm text-slate-400">Saved</p>
                <p className="mt-2 text-2xl font-semibold text-white">24</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-sm text-slate-400">Categories</p>
                <p className="mt-2 text-2xl font-semibold text-white">6</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title}>
            <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{feature.description}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Trending now</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">What people are reading</h2>
            </div>
            <Link to="/news" className="text-sm font-semibold text-sky-400 transition hover:text-sky-300">
              View all
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {trending.map((article) => (
              <div key={article.title} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <h3 className="font-semibold text-white">{article.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{article.meta}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Explore by topic</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Browse the categories that matter</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category}>{category}</Badge>
            ))}
          </div>
          <Link to="/search" className="mt-8 inline-flex rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-700">
            Search stories
          </Link>
        </Card>
      </section>

      <footer className="rounded-[2rem] border border-slate-800 bg-slate-900/80 px-6 py-8 text-center text-sm text-slate-400">
        <p>Flashly is crafted for readers who want clarity, depth, and a more human news experience.</p>
      </footer>
    </div>
  );
}

export default HomePage;
