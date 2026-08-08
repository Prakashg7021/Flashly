import { Badge, Card, EmptyState } from '../components/ui';

const articles = [
  {
    title: 'How AI is changing the way readers discover stories',
    summary: 'A look at how personalized recommendations are turning news consumption into a more efficient experience.',
    category: 'Technology',
  },
  {
    title: 'The rise of modular newsrooms and faster publishing cycles',
    summary: 'Editors are leaning into flexible workflows to keep subscribers informed in real time.',
    category: 'Media',
  },
  {
    title: 'City leaders commit to greener transit investments',
    summary: 'A new transportation plan aims to reduce emissions while improving daily commutes.',
    category: 'World',
  },
];

function NewsFeedPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">News feed</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">A modern, distraction-free reading experience.</h1>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {articles.map((article) => (
          <Card key={article.title} className="flex h-full flex-col">
            <div className="h-36 rounded-2xl bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.25),_transparent_60%),linear-gradient(135deg,_#0f172a,_#111827)]" />
            <div className="mt-4 flex-1">
              <Badge>{article.category}</Badge>
              <h2 className="mt-3 text-xl font-semibold text-white">{article.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{article.summary}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button className="rounded-full bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">Read more</button>
              <button className="rounded-full border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white">Save</button>
              <button className="rounded-full border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400 hover:text-white">Share</button>
            </div>
          </Card>
        ))}
      </div>

      <EmptyState title="No more stories right now" description="Try switching categories or coming back later for fresh updates." />
    </div>
  );
}

export default NewsFeedPage;
